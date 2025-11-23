/**
 * Outlook Connection Service
 * 
 * Manages Outlook email integration connection state
 * Uses MSAL for token acquisition and backend for storage/validation
 */

import { outlookLoginRequest, OUTLOOK_CONNECTION_STORAGE_KEY } from '@/src/features/platform/integrations/config/outlook-config';
import { OutlookConnectionStatus } from '@/src/features/platform/integrations/model/email';
import { azureAuthService } from './azure-auth-service';
import { microsoftServicesApi } from './microsoft-services-api';
import { MicrosoftService } from '@/src/features/platform/integrations/config/microsoft-services-config';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from '@/src/features/platform/common/config/env';

/**
 * Get the current Outlook connection status from localStorage
 */
export function getOutlookConnectionStatus(): OutlookConnectionStatus {
  try {
    const stored = localStorage.getItem(OUTLOOK_CONNECTION_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('[Outlook Connection] Failed to parse connection status:', error);
  }
  
  return {
    connected: false,
    email: null,
    connectedAt: null,
  };
}

/**
 * Save Outlook connection status to localStorage
 */
function saveOutlookConnectionStatus(status: OutlookConnectionStatus): void {
  try {
    localStorage.setItem(OUTLOOK_CONNECTION_STORAGE_KEY, JSON.stringify(status));
    console.log('[Outlook Connection] Connection status saved:', status);
  } catch (error) {
    console.error('[Outlook Connection] Failed to save connection status:', error);
  }
}

/**
 * Check if Outlook is currently connected
 */
export function isOutlookConnected(): boolean {
  const status = getOutlookConnectionStatus();
  return status.connected;
}

/**
 * Get the connected user's email address
 */
export function getConnectedEmail(): string | null {
  const status = getOutlookConnectionStatus();
  return status.email;
}

/**
 * Connect to a Microsoft service by triggering OAuth consent flow
 * Then register the service with backend using individual service endpoint
 * 
 * @param service - Microsoft service configuration (Outlook, Teams, OneDrive)
 */
export async function connectMicrosoftService(service: MicrosoftService): Promise<{
  success: boolean;
  email?: string;
  integrationId?: string;
  error?: string;
}> {
  try {
    console.log('[MS Service Connection] ===== STARTING CONNECTION =====');
    console.log('[MS Service Connection] Service:', service.displayName);
    console.log('[MS Service Connection] Service ID:', service.id);
    console.log('[MS Service Connection] Scopes to request:', service.scopes);
    
    // Step 1: Get current Azure account
    const account = await azureAuthService.getCurrentUser();
    console.log('[MS Service Connection] Current user:', account?.email);
    
    if (!account) {
      throw new Error('User must be signed in with Azure SSO first');
    }

    // Step 2: Acquire token with service-specific scopes using popup
    // The azure-auth-service will check for force consent flag and skip silent if needed
    console.log('[MS Service Connection] Calling acquireServiceToken with', service.displayName, 'scopes...');
    const tokenResponse = await azureAuthService.acquireServiceToken(service.scopes);
    
    if (!tokenResponse) {
      console.error('[MS Service Connection] Token acquisition returned null');
      throw new Error('Failed to acquire token');
    }

    console.log('[MS Service Connection] ✅ Token acquired successfully');
    console.log('[MS Service Connection] Token length:', tokenResponse.length);
    console.log('[MS Service Connection] 📤 Sending to backend with scopes:', service.scopes);
    console.log('[MS Service Connection] Connecting service via backend...');

    // Step 3: Connect service via backend API
    const result = await microsoftServicesApi.connectService(service.id, {
      access_token: tokenResponse,
      scopes: service.scopes,
      expires_in: 3600,
      account_info: {
        username: account.email,
        name: account.name,
        homeAccountId: account.azureId,
      },
    });

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to connect service');
    }

    console.log('[MS Service Connection] ✅ Backend connection successful:', result.data);

    // Step 4: Save connection status locally (for Outlook backward compatibility)
    if (service.id === 'outlook') {
      const connectionStatus: OutlookConnectionStatus = {
        connected: true,
        email: account.email,
        connectedAt: new Date().toISOString(),
        accountId: account.azureId,
        integrationId: result.data.integration_id,
      };
      saveOutlookConnectionStatus(connectionStatus);
    }
    
    console.log(`[MS Service Connection] ✅ Successfully connected to ${service.displayName}:`, account.email);
    
    return {
      success: true,
      email: account.email,
      integrationId: result.data.integration_id,
    };
  } catch (error: any) {
    console.error(`[MS Service Connection] Failed to connect to ${service.displayName}:`, error);
    
    // Handle user cancellation gracefully
    if (error?.message?.includes('user_cancelled') || error?.errorCode === 'user_cancelled') {
      return {
        success: false,
        error: 'User cancelled the connection',
      };
    }
    
    // Handle popup blocker errors
    if (error?.message?.includes('popup') || error?.message?.includes('window') || 
        error?.errorCode === 'popup_window_error' || error?.errorCode === 'empty_window_error') {
      return {
        success: false,
        error: 'Popup blocked by browser. Please allow popups and try again.',
      };
    }
    
    return {
      success: false,
      error: error?.message || `Failed to connect to ${service.displayName}`,
    };
  }
}

/**
 * Legacy function for backward compatibility
 * @deprecated Use connectMicrosoftService() instead
 */
export async function connectOutlook(): Promise<{
  success: boolean;
  email?: string;
  integrationId?: string;
  error?: string;
}> {
  const { MICROSOFT_SERVICES } = await import('@/src/features/platform/integrations/config/microsoft-services-config');
  const outlookService = MICROSOFT_SERVICES.find(s => s.id === 'outlook');
  if (!outlookService) {
    return { success: false, error: 'Outlook service not found' };
  }
  return connectMicrosoftService(outlookService);
}

/**
 * Check integration status from backend
 */
export async function checkBackendStatus(): Promise<{
  connected: boolean;
  email?: string;
  integrationId?: string;
  scopes?: string[];
  connectedAt?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      return { connected: false };
    }

    const response = await fetch(`${env.API_URL}/connect/microsoft/integration-status`, {
      headers: {
        'Authorization': `Bearer ${backendToken}`,
      },
    });

    if (!response.ok) {
      return { connected: false };
    }

    const data = await response.json();
    
    // Sync local status with backend
    if (data.connected) {
      const connectionStatus: OutlookConnectionStatus = {
        connected: true,
        email: data.metadata?.mail || data.metadata?.username,
        connectedAt: data.consent_granted_at,
        integrationId: data.integration_id,
      };
      saveOutlookConnectionStatus(connectionStatus);
    }

    return {
      connected: data.connected,
      email: data.metadata?.mail || data.metadata?.username,
      integrationId: data.integration_id,
      scopes: data.scopes,
      connectedAt: data.consent_granted_at,
    };
  } catch (error) {
    console.error('[Outlook Connection] Failed to check backend status:', error);
    return { connected: false };
  }
}

/**
 * Disconnect from a Microsoft service
 * 
 * @param service - Microsoft service configuration
 */
export async function disconnectMicrosoftService(service: MicrosoftService): Promise<void> {
  try {
    console.log(`[MS Service Connection] Disconnecting from ${service.displayName}...`);
    
    // Step 1: Disconnect service via backend API
    const result = await microsoftServicesApi.disconnectService(service.id);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to disconnect service');
    }
    
    console.log(`[MS Service Connection] ✅ ${service.displayName} disconnected from backend:`, result.data);
    
    // Step 2: Clear MSAL token cache for this service's scopes
    // This ensures next connection will show consent dialog again
    console.log(`[MS Service Connection] 🧹 Clearing token cache for ${service.displayName} scopes...`);
    console.log(`[DEBUG] Service scopes before clearing:`, service.scopes);
    console.log(`[DEBUG] Service scopes sorted:`, [...service.scopes].sort());
    const sortedScopes = [...service.scopes].sort();
    const expectedCacheKey = `force_consent_${sortedScopes.join('_')}`;
    console.log(`[DEBUG] Expected cache key:`, expectedCacheKey);
    await azureAuthService.clearServiceTokenCache(service.scopes);
    console.log(`[DEBUG] After clearServiceTokenCache call`);
    console.log(`[DEBUG] SessionStorage keys:`, Object.keys(sessionStorage));
    const actualCacheKey = sessionStorage.getItem(expectedCacheKey);
    console.log(`[DEBUG] Cache key value in sessionStorage:`, actualCacheKey);
    
    // // Step 3: Clear local storage for Outlook (backward compatibility)
    // if (service.id === 'outlook') {
    //   const disconnectedStatus: OutlookConnectionStatus = {
    //     connected: false,
    //     email: null,
    //     connectedAt: null,
    //   };
    //   saveOutlookConnectionStatus(disconnectedStatus);
    // }
    
    console.log(`[MS Service Connection] ✅ Fully disconnected from ${service.displayName}`);
  } catch (error) {
    console.error(`[MS Service Connection] Error during disconnect:`, error);
    
    // Clear token cache anyway (best effort)
    try {
      await azureAuthService.clearServiceTokenCache(service.scopes);
    } catch (cacheError) {
      console.warn(`[MS Service Connection] Failed to clear token cache:`, cacheError);
    }
    
    // Clear local storage anyway for Outlook
    if (service.id === 'outlook') {
      const disconnectedStatus: OutlookConnectionStatus = {
        connected: false,
        email: null,
        connectedAt: null,
      };
      saveOutlookConnectionStatus(disconnectedStatus);
    }
    throw error;
  }
}

/**
 * Check if force consent is required for a service
 * @param serviceId - ID of the Microsoft service
 * @returns true if consent should be forced
 * @deprecated - Now handled by clearServiceTokenCache in azure-auth-service
 */
function shouldForceConsent(serviceId: string): boolean {
  const forceConsentKey = `${serviceId}_force_consent`;
  const shouldForce = localStorage.getItem(forceConsentKey) === 'true';
  if (shouldForce) {
    console.log(`[MS Service Connection] 🔄 Force consent flag detected for ${serviceId}`);
  }
  return shouldForce;
}

/**
 * Clear force consent flag after successful connection
 * @param serviceId - ID of the Microsoft service
 * @deprecated - Now handled by clearServiceTokenCache in azure-auth-service
 */
function clearForceConsentFlag(serviceId: string): void {
  const forceConsentKey = `${serviceId}_force_consent`;
  localStorage.removeItem(forceConsentKey);
  console.log(`[MS Service Connection] ✅ Cleared force consent flag for ${serviceId}`);
}


/**
 * Legacy function for backward compatibility
 * @deprecated Use disconnectMicrosoftService() instead
 */
export async function disconnectOutlook(): Promise<void> {
  const { MICROSOFT_SERVICES } = await import('@/src/features/platform/integrations/config/microsoft-services-config');
  const outlookService = MICROSOFT_SERVICES.find(s => s.id === 'outlook');
  if (!outlookService) {
    throw new Error('Outlook service not found');
  }
  return disconnectMicrosoftService(outlookService);
}

/**
 * Get an access token with email permissions
 * Returns null if not connected or token acquisition fails
 */
export async function getOutlookAccessToken(): Promise<string | null> {
  try {
    const status = getOutlookConnectionStatus();
    
    if (!status.connected) {
      console.warn('[Outlook Connection] Not connected to Outlook');
      return null;
    }
    
    // Get token with email scopes
    const token = await azureAuthService.acquireEmailToken();
    
    if (!token) {
      console.warn('[Outlook Connection] Failed to acquire email token');
      // Mark as disconnected if token acquisition fails
      disconnectOutlook();
      return null;
    }
    
    return token;
  } catch (error) {
    console.error('[Outlook Connection] Failed to get Outlook access token:', error);
    // Disconnect on error to force re-authentication
    disconnectOutlook();
    return null;
  }
}

/**
 * Refresh connection status by checking if token is still valid
 */
export async function refreshConnectionStatus(): Promise<boolean> {
  const status = getOutlookConnectionStatus();
  
  if (!status.connected) {
    return false;
  }
  
  // Try to get a token to verify connection is still valid
  const token = await getOutlookAccessToken();
  
  if (!token) {
    // Token acquisition failed, disconnect
    disconnectOutlook();
    return false;
  }
  
  return true;
}

export const outlookConnectionService = {
  getOutlookConnectionStatus,
  isOutlookConnected,
  getConnectedEmail,
  connectOutlook,
  disconnectOutlook,
  connectMicrosoftService,
  disconnectMicrosoftService,
  getOutlookAccessToken,
  refreshConnectionStatus,
  checkBackendStatus,
};

