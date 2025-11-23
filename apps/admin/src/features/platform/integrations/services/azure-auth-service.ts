/**
 * Azure SSO Authentication Service
 * 
 * This service handles:
 * 1. Azure token management (access, refresh, ID tokens)
 * 2. Backend token exchange and synchronization
 * 3. Seamless integration with existing auth system
 * 4. Token refresh and renewal
 * 5. Logout coordination between Azure and backend
 */

import { PublicClientApplication, AccountInfo, AuthenticationResult } from '@azure/msal-browser';
import { msalConfig, loginRequest, azureConfig } from '@/src/features/platform/integrations/config/azure-config';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { exchangeAzureTokenWithBackend, BackendAuthResponse } from './azure-backend-api';
export interface AzureTokens {
  accessToken: string;
  idToken: string;
  refreshToken?: string;
  expiresOn: Date;
}

export interface BackendTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in?: number;
}

export interface AzureAuthUser {
  // Azure user data
  azureId: string;
  email: string;
  name: string;
  tenantId: string;
  
  // Backend user data (if registered)
  id?: string;
  first_name?: string;
  last_name?: string;
  account_slug?: string;
  account_name?: string;
  account_status?: string;
  roles?: string[];
  permissions?: string[];
  
  // Registration status
  isRegistered: boolean;
}

export class AzureAuthService {
  private msalInstance: PublicClientApplication;
  private currentAccount: AccountInfo | null = null;
  private tokenRefreshTimer: NodeJS.Timeout | null = null;
  private loginInProgress: boolean = false;

  constructor() {
    this.msalInstance = new PublicClientApplication(msalConfig);
  }

  /**
   * Initialize MSAL and handle redirect promise
   */
  async initialize(): Promise<void> {
    await this.msalInstance.initialize();
    
    // Handle redirect promise on page load
    const response = await this.msalInstance.handleRedirectPromise();
    if (response) {
      console.log('[Azure Auth Service] Redirect response received:', response);
      this.currentAccount = response.account;
      
      // Reset login in progress flag since redirect completed
      this.loginInProgress = false;
      
      try {
        await this.handleAuthenticationResult(response);
      } catch (error) {
        console.error('[Azure Auth Service] Failed to handle authentication result:', error);
        
        // Store error in sessionStorage for redirect page to handle
        const errorMessage = this.extractErrorMessage(error);
        sessionStorage.setItem('azure_auth_error', errorMessage);
        
        // Don't throw, let the redirect page handle it
        return;
      }
    } else {
      // No redirect response, reset the flag to allow new login attempts
      this.loginInProgress = false;
    }

    // Check for existing account
    const accounts = this.msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      this.currentAccount = accounts[0];
      console.log('[Azure Auth Service] Existing account found:', this.currentAccount);
    }
  }

  /**
   * Clear any stale interaction state from MSAL
   * This helps recover from interrupted authentication flows
   */
  private clearStaleInteractionState(): void {
    try {
      // MSAL stores interaction status in sessionStorage with a specific key pattern
      // Clear any interaction_status keys to reset the state
      const keys = Object.keys(sessionStorage);
      keys.forEach(key => {
        if (key.includes('interaction.status') || key.includes('interaction_status')) {
          console.log('[Azure Auth Service] Clearing stale interaction state:', key);
          sessionStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.warn('[Azure Auth Service] Failed to clear stale interaction state:', error);
    }
  }

  /**
   * Login with Azure SSO
   */
  async login(): Promise<AzureAuthUser | null> {
    try {
      // Prevent multiple simultaneous login attempts
      if (this.loginInProgress) {
        console.warn('[Azure Auth Service] Login already in progress, ignoring duplicate request');
        throw new Error('Authentication is already in progress. Please wait a moment.');
      }
      
      console.log('[Azure Auth Service] Starting Azure login...');
      
      // Clear any stale interaction state before attempting login
      this.clearStaleInteractionState();
      
      this.loginInProgress = true;
      
      const response = await this.msalInstance.loginRedirect(loginRequest);
      // Note: loginRedirect doesn't return a response, it redirects
      // The actual handling happens in handleRedirectPromise after redirect
      // The flag will be reset after redirect completes
      return null;
    } catch (error: any) {
      // Reset the flag on error
      this.loginInProgress = false;
      
      console.error('[Azure Auth Service] Login failed:', error);
      
      // Handle the specific "interaction_in_progress" error
      if (error?.errorCode === 'interaction_in_progress' || 
          error?.message?.includes('interaction_in_progress')) {
        console.warn('[Azure Auth Service] Interaction already in progress - clearing stale state and asking user to retry');
        
        // Clear the stale state so next attempt can succeed
        this.clearStaleInteractionState();
        
        throw new Error('Authentication is already in progress. Please wait a moment and try again.');
      }
      
      throw error;
    }
  }

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<AzureAuthUser | null> {
    if (!this.currentAccount) {
      return null;
    }

    try {
      // Get fresh Azure tokens
      const azureTokens = await this.getAzureTokens();
      if (!azureTokens) {
        return null;
      }

      // Exchange with backend
      const backendResponse = await this.exchangeTokensWithBackend(azureTokens);
      
      return this.mapToAzureAuthUser(this.currentAccount, backendResponse);
    } catch (error) {
      console.error('[Azure Auth Service] Failed to get current user:', error);
      return null;
    }
  }

  /**
   * Get Azure access tokens (with automatic refresh)
   */
  async getAzureTokens(): Promise<AzureTokens | null> {
    if (!this.currentAccount) {
      return null;
    }

    try {
      const response = await this.msalInstance.acquireTokenSilent({
        ...loginRequest,
        account: this.currentAccount,
      });

      return {
        accessToken: response.accessToken,
        idToken: response.idToken,
        expiresOn: response.expiresOn || new Date(),
      };
    } catch (error) {
      console.error('[Azure Auth Service] Failed to acquire tokens silently:', error);
      
      // Try interactive token acquisition
      try {
        const response = await this.msalInstance.acquireTokenRedirect({
          ...loginRequest,
          account: this.currentAccount,
        });
        // This will redirect, so we won't reach this return
        return null;
      } catch (interactiveError) {
        console.error('[Azure Auth Service] Interactive token acquisition failed:', interactiveError);
        return null;
      }
    }
  }

  /**
   * Get backend access token (for API calls)
   */
  getBackendAccessToken(): string | null {
    return authStorage.getAccessToken();
  }

  /**
   * Refresh backend tokens using Azure tokens
   */
  async refreshBackendTokens(): Promise<boolean> {
    try {
      const azureTokens = await this.getAzureTokens();
      if (!azureTokens) {
        return false;
      }

      const backendResponse = await this.exchangeTokensWithBackend(azureTokens);
      
      if (backendResponse.user_exists) {
        const registeredResponse = backendResponse as any;
        authStorage.setAccessToken(registeredResponse.access_token);
        authStorage.setRefreshToken(registeredResponse.refresh_token);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('[Azure Auth Service] Failed to refresh backend tokens:', error);
      return false;
    }
  }

  /**
   * Logout from both Azure and backend
   */
  async logout(): Promise<void> {
    try {
      console.log('[Azure Auth Service] Starting comprehensive logout...');
      
      // Step 1: Call backend logout endpoint if we have a token
      const backendToken = authStorage.getAccessToken();
      if (backendToken) {
        try {
          console.log('[Azure Auth Service] Calling backend logout...');
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${backendToken}`,
              'Content-Type': 'application/json',
            },
          });
          console.log('[Azure Auth Service] Backend logout successful');
        } catch (backendError) {
          console.warn('[Azure Auth Service] Backend logout failed:', backendError);
          // Continue with logout even if backend call fails
        }
      }
      
      // Step 2: Clear all local storage and state
      authStorage.clearAll();
      sessionStorage.removeItem('azure_user_details');
      
      // Clear current account
      this.currentAccount = null;
      
      // Reset login flag
      this.loginInProgress = false;
      
      // Clear token refresh timer
      if (this.tokenRefreshTimer) {
        clearTimeout(this.tokenRefreshTimer);
        this.tokenRefreshTimer = null;
      }
      
      // Clear account slug cookie
      document.cookie = 'account_slug=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      
      console.log('[Azure Auth Service] Local state cleared');
      
      // Step 3: Logout from Azure (this will redirect)
      console.log('[Azure Auth Service] Redirecting to Azure logout...');
      await this.msalInstance.logoutRedirect({
        postLogoutRedirectUri: azureConfig.postLogoutRedirectUri,
      });
    } catch (error) {
      console.error('[Azure Auth Service] Logout failed:', error);
      
      // Even if logout fails, clear local state and redirect
      authStorage.clearAll();
      sessionStorage.removeItem('azure_user_details');
      this.currentAccount = null;
      this.loginInProgress = false;
      
      if (this.tokenRefreshTimer) {
        clearTimeout(this.tokenRefreshTimer);
        this.tokenRefreshTimer = null;
      }
      
      // Force redirect to signin page
      window.location.href = '/auth/signin';
    }
  }

  /**
   * Silent logout (clear local state without Azure redirect)
   * Useful for session expiry or when Azure logout is not needed
   */
  async silentLogout(): Promise<void> {
    try {
      console.log('[Azure Auth Service] Starting silent logout...');
      
      // Call backend logout if possible
      const backendToken = authStorage.getAccessToken();
      if (backendToken) {
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${backendToken}`,
              'Content-Type': 'application/json',
            },
          });
        } catch (error) {
          console.warn('[Azure Auth Service] Backend logout failed during silent logout:', error);
        }
      }
      
      // Clear all local state
      authStorage.clearAll();
      sessionStorage.removeItem('azure_user_details');
      this.currentAccount = null;
      this.loginInProgress = false;
      
      if (this.tokenRefreshTimer) {
        clearTimeout(this.tokenRefreshTimer);
        this.tokenRefreshTimer = null;
      }
      
      // Clear cookies
      document.cookie = 'account_slug=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      
      console.log('[Azure Auth Service] Silent logout completed');
    } catch (error) {
      console.error('[Azure Auth Service] Silent logout failed:', error);
      throw error;
    }
  }

  /**
   * Check if user is authenticated with Azure
   */
  isAzureAuthenticated(): boolean {
    return this.currentAccount !== null;
  }

  /**
   * Check if user is authenticated with backend
   */
  isBackendAuthenticated(): boolean {
    return authStorage.getAccessToken() !== null;
  }

  /**
   * Setup automatic token refresh
   */
  private setupTokenRefresh(): void {
    // Refresh tokens every 50 minutes (Azure tokens expire in 1 hour)
    this.tokenRefreshTimer = setInterval(async () => {
      console.log('[Azure Auth Service] Refreshing tokens...');
      
      try {
        const success = await this.refreshBackendTokens();
        if (!success) {
          console.warn('[Azure Auth Service] Token refresh failed, performing silent logout...');
          await this.silentLogout();
          
          // Redirect to signin with message
          window.location.href = '/auth/signin?message=Session expired. Please sign in again.';
        }
      } catch (error) {
        console.error('[Azure Auth Service] Token refresh error:', error);
        
        // On refresh error, perform silent logout and redirect
        try {
          await this.silentLogout();
        } catch (logoutError) {
          console.error('[Azure Auth Service] Silent logout failed:', logoutError);
        }
        
        window.location.href = '/auth/signin?message=Session expired. Please sign in again.';
      }
    }, 50 * 60 * 1000); // 50 minutes
  }

  /**
   * Handle authentication result after login/redirect
   */
  private async handleAuthenticationResult(result: AuthenticationResult): Promise<void> {
    try {
      console.log('[Azure Auth Service] Processing authentication result...');
      
      // Exchange tokens with backend
      const backendResponse = await this.exchangeTokensWithBackend({
        accessToken: result.accessToken,
        idToken: result.idToken,
        expiresOn: result.expiresOn || new Date(),
      });

      if (backendResponse.user_exists) {
        // User is registered - store backend tokens and setup refresh
        const registeredResponse = backendResponse as any;
        authStorage.setAccessToken(registeredResponse.access_token);
        authStorage.setRefreshToken(registeredResponse.refresh_token);
        sessionStorage.setItem('azure_backend_auth_completed', 'true');
        
        // Store user data
        const user = {
          user_id: registeredResponse.user.id,
          email: registeredResponse.user.email,
          first_name: registeredResponse.user.first_name,
          last_name: registeredResponse.user.last_name,
          account_id: registeredResponse.account.id,
          account_slug: registeredResponse.account.slug,
          account_name: registeredResponse.account.name,
          account_status: registeredResponse.account.status as 'trial' | 'active' | 'suspended',
          workspace_id: registeredResponse.workspace?.id,
          roles: registeredResponse.user.roles,
          permissions: registeredResponse.user.permissions,
        };
        authStorage.setCachedUser(user);
        
        // Set account slug cookie
        document.cookie = `account_slug=${registeredResponse.account.slug}; path=/; max-age=31536000`;
        
        // Setup token refresh
        this.setupTokenRefresh();
        // Redirect to dashboard
        const redirectPath = registeredResponse.account.slug ? `/${registeredResponse.account.slug}` : '/';
        window.location.href = redirectPath;
      } else {
        // User not registered - store Azure data for later use
        const unregisteredResponse = backendResponse as any;
        sessionStorage.setItem('azure_user_details', JSON.stringify({
          email: unregisteredResponse.user_details.email,
          first_name: unregisteredResponse.user_details.first_name,
          last_name: unregisteredResponse.user_details.last_name,
          azure_id: unregisteredResponse.user_details.azure_id,
          tenant_id: unregisteredResponse.user_details.tenant_id,
          display_name: unregisteredResponse.user_details.display_name,
          azure_token: result.idToken,
        }));
        
        // Clear any previous OTP verification state
        sessionStorage.removeItem('otp_sent_time');
        sessionStorage.removeItem('otp_verified');
        sessionStorage.removeItem('verified_otp_code');
        sessionStorage.setItem('backend_auth_required', 'true');
      }
    } catch (error) {
      console.error('[Azure Auth Service] Failed to handle authentication result:', error);
      throw error;
    }
  }

  /**
   * Exchange Azure tokens with backend
   */
  private async exchangeTokensWithBackend(azureTokens: AzureTokens): Promise<BackendAuthResponse> {
    if (!this.currentAccount) {
      throw new Error('No Azure account available');
    }

    return exchangeAzureTokenWithBackend({
      azure_token: azureTokens.idToken,
      user_info: {
        id: this.currentAccount.homeAccountId,
        email: this.currentAccount.username,
        name: this.currentAccount.name || this.currentAccount.username,
        tenantId: this.currentAccount.tenantId,
      },
    });
  }

  /**
   * Map Azure account and backend response to AzureAuthUser
   */
  private mapToAzureAuthUser(account: AccountInfo, backendResponse: BackendAuthResponse): AzureAuthUser {
    const baseUser: AzureAuthUser = {
      azureId: account.homeAccountId,
      email: account.username,
      name: account.name || account.username,
      tenantId: account.tenantId,
      isRegistered: backendResponse.user_exists,
    };

    if (backendResponse.user_exists) {
      const registeredResponse = backendResponse as any;
      return {
        ...baseUser,
        id: registeredResponse.user.id,
        first_name: registeredResponse.user.first_name,
        last_name: registeredResponse.user.last_name,
        account_slug: registeredResponse.account.slug,
        account_name: registeredResponse.account.name,
        account_status: registeredResponse.account.status,
        roles: registeredResponse.user.roles,
        permissions: registeredResponse.user.permissions,
      };
    }

    return baseUser;
  }

  /**
   * Acquire token with email permissions (Mail.ReadWrite, Mail.Send)
   * Used for Outlook email integration
   * @returns Access token with email scopes or null if failed
   */
  /**
   * Clear cached tokens for specific scopes
   * This forces re-consent when acquiring tokens for these scopes again
   * Call this when disconnecting an integration
   * @param scopes - Array of Microsoft Graph scopes to clear cache for
   */
  async clearServiceTokenCache(scopes: string[]): Promise<void> {
    console.log('[Azure Auth Service] 🧹 Clearing token cache for scopes:', scopes);
    console.log('[Azure Auth Service] 📋 Input scopes count:', scopes.length);
    console.log('[Azure Auth Service] 🔍 Current account:', this.currentAccount ? this.currentAccount.username : 'null');
    
    if (!this.currentAccount) {
      console.warn('[Azure Auth Service] ⚠️ No current account, nothing to clear');
      console.warn('[Azure Auth Service] ⚠️ This will prevent cache clearing!');
      return;
    }

    try {
      // MSAL doesn't provide a direct API to remove specific tokens by scope
      // The most reliable way is to use a flag-based approach to skip silent token
      // acquisition and force the popup/consent dialog on next connection attempt
      
      // Create a unique cache key based on sorted scopes
      // IMPORTANT: Create a copy before sorting to avoid mutating the original array
      const sortedScopes = [...scopes].sort();
      const cacheKey = `force_consent_${sortedScopes.join('_')}`;
      console.log('[Azure Auth Service] 🔑 Generated cache key:', cacheKey);
      console.log('[Azure Auth Service] 📝 Sorted scopes:', sortedScopes);
      
      sessionStorage.setItem(cacheKey, 'true');
      
      // Verify it was set
      const verify = sessionStorage.getItem(cacheKey);
      console.log('[Azure Auth Service] ✅ Token cache invalidated for scopes. Next token request will require consent.');
      console.log('[Azure Auth Service] 🔑 Cache invalidation key:', cacheKey);
      console.log('[Azure Auth Service] ✅ Verification - cache key value:', verify);
    } catch (error) {
      console.error('[Azure Auth Service] ❌ Failed to clear token cache:', error);
      // Don't throw - this is not critical
    }
  }

  /**
   * Acquire token with custom Microsoft Graph scopes
   * Used for Microsoft service integrations (Outlook, Teams, OneDrive, etc.)
   * @param scopes - Array of Microsoft Graph scopes to request
   * @returns Access token with requested scopes or null if failed
   */
  async acquireServiceToken(scopes: string[]): Promise<string | null> {
    console.log('[Azure Auth Service] ===== ACQUIRE SERVICE TOKEN CALLED =====');
    console.log('[Azure Auth Service] MSAL Instance initialized:', !!this.msalInstance);
    console.log('[Azure Auth Service] Current account:', this.currentAccount);
    console.log('[Azure Auth Service] 📋 Scopes to request:', scopes);
    
    if (!this.currentAccount) {
      console.error('[Azure Auth Service] ❌ No current account available for service token');
      return null;
    }

    if (!scopes || scopes.length === 0) {
      console.error('[Azure Auth Service] ❌ No scopes provided');
      return null;
    }

    // Check if we need to force consent (after disconnect)
    // IMPORTANT: Create a copy before sorting to avoid mutating the original array
    const sortedScopes = [...scopes].sort();
    const cacheKey = `force_consent_${sortedScopes.join('_')}`;
    console.log('[Azure Auth Service] 🔍 Checking for force consent flag...');
    console.log('[Azure Auth Service] 🔑 Cache key to check:', cacheKey);
    console.log('[Azure Auth Service] 📝 Sorted scopes:', sortedScopes);
    
    const forceConsent = sessionStorage.getItem(cacheKey) === 'true';
    console.log('[Azure Auth Service] 🔍 Force consent flag value:', forceConsent);
    
    // Also check all sessionStorage keys for debugging
    const allKeys = Object.keys(sessionStorage).filter(k => k.startsWith('force_consent_'));
    console.log('[Azure Auth Service] 📋 All force_consent keys in sessionStorage:', allKeys);
    
    if (forceConsent) {
      console.log('[Azure Auth Service] 🔄 Force consent flag detected - skipping silent token acquisition');
      // Clear the flag
      sessionStorage.removeItem(cacheKey);
      console.log('[Azure Auth Service] 🗑️ Force consent flag cleared');
    } else {
      console.log('[Azure Auth Service] ℹ️ No force consent flag found - will try silent acquisition first');
    }

    try {
      const tokenRequest = {
        scopes: scopes,
        account: this.currentAccount,
      };
      
      // If force consent is set, skip silent token acquisition and go straight to popup
      if (!forceConsent) {
        // Try silent token acquisition first (normal flow)
        console.log('[Azure Auth Service] 🔇 Attempting silent token acquisition...');
        try {
          const response = await this.msalInstance.acquireTokenSilent(tokenRequest);
          
          console.log('[Azure Auth Service] ✅ Service token acquired silently!');
          console.log('[Azure Auth Service] Token length:', response.accessToken.length);
          console.log('[Azure Auth Service] 🔑 Granted scopes:', response.scopes);
          console.log('[Azure Auth Service] 📅 Token expires:', response.expiresOn);
          return response.accessToken;
        } catch (silentError: any) {
          console.log('[Azure Auth Service] ⚠️ Silent token acquisition failed');
          console.log('[Azure Auth Service] Silent error code:', silentError?.errorCode);
          console.log('[Azure Auth Service] Silent error message:', silentError?.message);
          // Continue to popup below
        }
      }
      
      // Silent failed or force consent - show popup for consent
      try {
        console.log('[Azure Auth Service] 🪟 Opening popup for consent...');
        const response = await this.msalInstance.acquireTokenPopup(tokenRequest);
        
        console.log('[Azure Auth Service] ✅ Service token acquired via popup!');
        console.log('[Azure Auth Service] Token length:', response.accessToken.length);
        console.log('[Azure Auth Service] 🔑 Granted scopes:', response.scopes);
        console.log('[Azure Auth Service] 📅 Token expires:', response.expiresOn);
        return response.accessToken;
      } catch (popupError: any) {
        console.error('[Azure Auth Service] ❌ Popup token acquisition failed');
        console.error('[Azure Auth Service] Popup error code:', popupError?.errorCode);
        console.error('[Azure Auth Service] Popup error message:', popupError?.message);
        
        // If popup was blocked, throw specific error
        if (popupError?.errorCode === 'popup_window_error' || popupError?.errorCode === 'empty_window_error') {
          const blockError = new Error('POPUP_BLOCKED: Please allow popups for this site in your browser settings');
          (blockError as any).errorCode = 'popup_blocked';
          throw blockError;
        }
        
        throw popupError;
      }
    } catch (error: any) {
      console.error('[Azure Auth Service] ❌ FATAL: Failed to acquire service token');
      console.error('[Azure Auth Service] Error type:', typeof error);
      console.error('[Azure Auth Service] Error code:', error?.errorCode);
      console.error('[Azure Auth Service] Error message:', error?.message);
      
      // Handle user cancellation gracefully
      if (error?.errorCode === 'user_cancelled' || error?.message?.includes('user_cancelled')) {
        console.log('[Azure Auth Service] ℹ️ User cancelled service token acquisition');
      }
      
      // Check for popup blocker
      if (error?.message?.includes('popup') || error?.errorCode?.includes('popup')) {
        console.error('[Azure Auth Service] ❌ Popup might be blocked by browser!');
      }
      
      return null;
    }
  }

  /**
   * Acquire token with email permissions (Mail.ReadWrite, Mail.Send)
   * Used for Outlook email integration
   * @deprecated Use acquireServiceToken(scopes) instead for better flexibility
   * @returns Access token with email scopes or null if failed
   */
  async acquireEmailToken(): Promise<string | null> {
    console.log('[Azure Auth Service] ⚠️ acquireEmailToken() is deprecated, use acquireServiceToken() instead');
    const { outlookLoginRequest } = await import('@/src/features/platform/integrations/config/outlook-config');
    return this.acquireServiceToken(outlookLoginRequest.scopes);
  }

  /**
   * Extract user-friendly error message from various error formats
   */
  private extractErrorMessage(error: any): string {
    console.log('[Azure Auth Service] Extracting error message from:', error);
    
    // Handle standard Error objects first (most common case)
    if (error instanceof Error) {
      // Error.message should already contain the extracted message from azure-backend-api.ts
      if (error.message && error.message !== '[object Object]') {
        return error.message;
      }
    }

    // Handle backend API error responses with nested detail object
    // Format: {"detail": {"message": "...", "code": "..."}}
    if (error?.detail && typeof error.detail === 'object' && error.detail.message) {
      return error.detail.message;
    }

    // Handle backend API error responses with string detail
    // Format: {"detail": "string message"}
    if (error?.detail && typeof error.detail === 'string') {
      return error.detail;
    }

    // Handle errorData attached to Error object (from our backend API error handling)
    if (error?.errorData?.detail) {
      const detail = error.errorData.detail;
      if (typeof detail === 'object' && detail.message) {
        return detail.message;
      }
      if (typeof detail === 'string') {
        return detail;
      }
    }

    // Handle response with error property (axios-style errors)
    if (error?.response?.data?.detail) {
      const detail = error.response.data.detail;
      if (typeof detail === 'object' && detail.message) {
        return detail.message;
      }
      if (typeof detail === 'string') {
        return detail;
      }
    }

    // Handle direct message property
    if (error?.message && typeof error.message === 'string' && error.message !== '[object Object]') {
      return error.message;
    }

    // Handle string errors
    if (typeof error === 'string') {
      return error;
    }

    // Default error message
    console.warn('[Azure Auth Service] Could not extract error message, using default');
    return 'Microsoft authentication failed. Please try again.';
  }
}

// Export singleton instance
export const azureAuthService = new AzureAuthService();
