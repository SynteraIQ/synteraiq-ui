/**
 * Step 6: Azure Backend Integration
 * 
 * Service to exchange Azure tokens with backend
 */

import { azureConfig } from '@/src/features/platform/integrations/config/azure-config';

export interface AzureTokenExchangeRequest {
  azure_token: string;
  user_info: {
    id: string;
    email: string;
    name: string;
    tenantId: string;
  };
}

// Response for registered users
export interface RegisteredUserResponse {
  success: true;
  user_exists: true;
  access_token: string;
  refresh_token: string;
  token_type?: string;
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    roles: string[];
    permissions: string[];
  };
  account: {
    id: string;
    slug: string;
    name: string;
    status: string;
  };
  workspace: any | null;
}

// Response for unregistered users
export interface UnregisteredUserResponse {
  success: true;
  user_exists: false;
  message: string;
  user_details: {
    email: string;
    first_name: string;
    last_name: string;
    azure_id: string;
    tenant_id: string;
    display_name: string;
  };
  azure_verified: boolean;
  registration_required: true;
}

// Union type for backend response
export type BackendAuthResponse = RegisteredUserResponse | UnregisteredUserResponse;

/**
 * Exchange Azure token with backend for application tokens
 */
export async function exchangeAzureTokenWithBackend(
  request: AzureTokenExchangeRequest
): Promise<BackendAuthResponse> {
  console.log('[Azure Backend] Exchanging token with backend...');
  
  try {
    const response = await fetch(`${azureConfig.backendUrl}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${request.azure_token}`,
      },
      body: JSON.stringify({
        azure_token: request.azure_token,
        user_info: request.user_info,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      
      // Extract error message from various formats
      let errorMessage = `Backend authentication failed: ${response.status} ${response.statusText}`;
      
      if (errorData) {
        // Handle {"detail": {"message": "...", "code": "..."}}
        if (errorData.detail && typeof errorData.detail === 'object' && errorData.detail.message) {
          errorMessage = errorData.detail.message;
        }
        // Handle {"detail": "string message"}
        else if (typeof errorData.detail === 'string') {
          errorMessage = errorData.detail;
        }
        // Handle {"message": "..."}
        else if (errorData.message) {
          errorMessage = errorData.message;
        }
      }
      
      // Create error object with the extracted message and attach original error data
      const error = new Error(errorMessage);
      (error as any).detail = errorData?.detail;
      (error as any).errorData = errorData;
      throw error;
    }

    const data = await response.json();
    console.log('[Azure Backend] Token exchange successful');
    
    return data;
  } catch (error) {
    console.error('[Azure Backend] Token exchange failed:', error);
    throw error;
  }
}

/**
 * Validate Azure token with backend
 */
export async function validateAzureTokenWithBackend(azureToken: string): Promise<boolean> {
  try {
    const response = await fetch(`${azureConfig.backendUrl}/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${azureToken}`,
      },
      body: JSON.stringify({
        azure_token: azureToken,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('[Azure Backend] Token validation failed:', error);
    return false;
  }
}
