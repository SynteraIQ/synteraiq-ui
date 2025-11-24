/**
 * Microsoft Services API Service
 * 
 * Handles API calls for individual Microsoft 365 services (Outlook, Teams, OneDrive)
 */

import { env } from '@/src/features/platform/common/config/env';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';

export interface MicrosoftServiceStatus {
  id: string;
  name: string;
  description: string;
  icon: string;
  capabilities: string[];
  required_scopes: string[];
  connected: boolean;
  status: 'connected' | 'not_connected';
  email?: string; // Connected user's email
  connected_at?: string; // ISO timestamp of when it was connected
  integration_id?: string; // Backend integration ID
}

export interface MicrosoftServicesResponse {
  provider: string;
  provider_connected: boolean;
  services: MicrosoftServiceStatus[];
}

export interface ConnectServiceRequest {
  access_token: string;
  scopes: string[];
  expires_in: number;
  account_info: {
    username: string;
    name: string;
    homeAccountId?: string;
  };
}

export interface ConnectServiceResponse {
  success: boolean;
  service: string;
  integration_id: string;
  message: string;
}

export interface DisconnectServiceResponse {
  success: boolean;
  service: string;
  message: string;
  remaining_services: string[];
}

export const microsoftServicesApi = {
  /**
   * Get all Microsoft services with their connection status
   */
  async getServicesStatus(): Promise<{
    success: boolean;
    data?: MicrosoftServicesResponse;
    error?: string;
  }> {
    try {
      const backendToken = authStorage.getAccessToken();
      if (!backendToken) {
        return { success: false, error: 'User not authenticated' };
      }

      console.log('[MS Services API] Fetching services status...');

      const response = await fetch(`${env.API_URL}/connect/microsoft/services`, {
        headers: {
          'Authorization': `Bearer ${backendToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to fetch services: ${response.status}`);
      }

      const data = await response.json();
      console.log('[MS Services API] Services status:', data);

      return { success: true, data };
    } catch (error: any) {
      console.error('[MS Services API] Failed to fetch services:', error);
      return { success: false, error: error.message || 'Failed to fetch services' };
    }
  },

  /**
   * Connect an individual Microsoft service
   */
  async connectService(
    serviceId: string,
    request: ConnectServiceRequest
  ): Promise<{
    success: boolean;
    data?: ConnectServiceResponse;
    error?: string;
  }> {
    try {
      const backendToken = authStorage.getAccessToken();
      if (!backendToken) {
        return { success: false, error: 'User not authenticated' };
      }

      console.log(`[MS Services API] Connecting service: ${serviceId}`);
      console.log('[MS Services API] Request:', { ...request, access_token: '***' });

      const response = await fetch(
        `${env.API_URL}/connect/microsoft/services/${serviceId}/connect`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${backendToken}`,
          },
          body: JSON.stringify(request),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to connect ${serviceId}: ${response.status}`);
      }

      const data = await response.json();
      console.log(`[MS Services API] ✅ ${serviceId} connected:`, data);

      return { success: true, data };
    } catch (error: any) {
      console.error(`[MS Services API] Failed to connect ${serviceId}:`, error);
      return { success: false, error: error.message || `Failed to connect ${serviceId}` };
    }
  },

  /**
   * Disconnect an individual Microsoft service
   */
  async disconnectService(serviceId: string): Promise<{
    success: boolean;
    data?: DisconnectServiceResponse;
    error?: string;
  }> {
    try {
      const backendToken = authStorage.getAccessToken();
      if (!backendToken) {
        return { success: false, error: 'User not authenticated' };
      }

      console.log(`[MS Services API] Disconnecting service: ${serviceId}`);

      const response = await fetch(
        `${env.API_URL}/connect/microsoft/services/${serviceId}/disconnect`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${backendToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Failed to disconnect ${serviceId}: ${response.status}`);
      }

      const data = await response.json();
      console.log(`[MS Services API] ✅ ${serviceId} disconnected:`, data);

      return { success: true, data };
    } catch (error: any) {
      console.error(`[MS Services API] Failed to disconnect ${serviceId}:`, error);
      return { success: false, error: error.message || `Failed to disconnect ${serviceId}` };
    }
  },
};

