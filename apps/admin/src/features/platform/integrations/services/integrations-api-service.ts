/**
 * Integrations API Service
 * 
 * Handles fetching available integration providers and managing user connections
 */

import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { env } from '@/src/features/platform/common/config/env';

/**
 * Integration Provider from backend
 */
export interface IntegrationProvider {
  id: string;
  name: string;
  display_name: string;
  provider_type: string;
  status: string;
  capabilities: string[];
}

/**
 * User's connected integration
 */
export interface UserIntegration {
  id: string;
  provider_id: string;
  provider_name: string;
  provider_display_name: string;
  status: string;
  consent_granted_at: string | null;
  last_sync_at: string | null;
  scopes?: string[];
  provider_metadata?: {
    mail?: string;
    displayName?: string;
    username?: string;
    [key: string]: any;
  };
}

/**
 * Get all available integration providers
 */
export async function getAvailableProviders(): Promise<{
  success: boolean;
  providers?: IntegrationProvider[];
  error?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${env.API_URL}/connect/providers`, {
      headers: {
        'Authorization': `Bearer ${backendToken}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to fetch providers');
    }

    const providers = await response.json();

    return {
      success: true,
      providers,
    };
  } catch (error: any) {
    console.error('[Integrations API] Failed to fetch providers:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch providers',
    };
  }
}

/**
 * Get user's connected integrations
 */
export async function getUserIntegrations(): Promise<{
  success: boolean;
  integrations?: UserIntegration[];
  error?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${env.API_URL}/connect/my-integrations`, {
      headers: {
        'Authorization': `Bearer ${backendToken}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to fetch integrations');
    }

    const integrations = await response.json();

    return {
      success: true,
      integrations,
    };
  } catch (error: any) {
    console.error('[Integrations API] Failed to fetch user integrations:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch integrations',
    };
  }
}

/**
 * Get details of a specific integration
 */
export async function getIntegrationDetails(integrationId: string): Promise<{
  success: boolean;
  integration?: UserIntegration;
  error?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${env.API_URL}/connect/integrations/${integrationId}`,
      {
        headers: {
          'Authorization': `Bearer ${backendToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to fetch integration details');
    }

    const integration = await response.json();

    return {
      success: true,
      integration,
    };
  } catch (error: any) {
    console.error('[Integrations API] Failed to fetch integration details:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch integration details',
    };
  }
}

/**
 * Disconnect an integration
 */
export async function disconnectIntegration(integrationId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const backendToken = authStorage.getAccessToken();
    if (!backendToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${env.API_URL}/connect/integrations/${integrationId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${backendToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'Failed to disconnect integration');
    }

    return {
      success: true,
    };
  } catch (error: any) {
    console.error('[Integrations API] Failed to disconnect:', error);
    return {
      success: false,
      error: error.message || 'Failed to disconnect',
    };
  }
}

/**
 * Check if a specific provider is connected
 */
export function isProviderConnected(
  providerName: string,
  userIntegrations: UserIntegration[]
): boolean {
  return userIntegrations.some(
    (integration) =>
      integration.provider_name === providerName &&
      integration.status === 'connected'
  );
}

/**
 * Get user's integration for a specific provider
 */
export function getUserIntegrationForProvider(
  providerName: string,
  userIntegrations: UserIntegration[]
): UserIntegration | undefined {
  return userIntegrations.find(
    (integration) => integration.provider_name === providerName
  );
}

// Export service object
export const integrationsApiService = {
  getAvailableProviders,
  getUserIntegrations,
  getIntegrationDetails,
  disconnectIntegration,
  isProviderConnected,
  getUserIntegrationForProvider,
};

