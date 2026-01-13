/**
 * API Client for Admin App
 * 
 * Uses the enhanced createFetchClient from @synteraiq/platform-api
 * with admin-specific configuration (token refresh, toast notifications, etc.)
 */

import { env } from '@/src/features/platform/common/config/env';
import { toast } from 'sonner';
import * as authUtils from '@/src/features/platform/auth/utils/auth-utils';
import { createFetchClient, NetworkError } from '@synteraiq/platform-api';
import type { FetchOptions } from '@synteraiq/platform-api';

// Re-export NetworkError for backward compatibility
export { NetworkError };

const logout = () => {
  authUtils.logout();
  window.location.href = '/auth/signin';
};

const refreshToken = async (): Promise<string | null> => {
  const refreshTokenValue = authUtils.getRefreshToken();
  if (!refreshTokenValue) {
    console.log('API CLIENT ERROR - No refresh token found, redirecting to logout');
    logout();
    throw new Error('Authentication required');
  }
  
  try {
    // Use a raw fetch to avoid circular dependency with fetchClient
    const response = await fetch(`${env.API_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshTokenValue }),
    });
    
    if (!response.ok) {
      throw new Error('Token refresh failed');
    }
    
    const data = await response.json();
    if (data?.access_token) {
      authUtils.setAccessToken(data.access_token);
      return data.access_token;
    }
    
    throw new Error('No access token in refresh response');
  } catch (error) {
    console.log('API CLIENT ERROR - Token refresh error, redirecting to logout');
    logout();
    throw error;
  }
};

/**
 * Get authorization headers for API requests
 * Useful for streaming requests that bypass fetchClient
 */
export const getAuthHeaders = async (): Promise<Record<string, string>> => {
  let token = authUtils.getAccessToken();

  if (!token) {
    const user = await authUtils.refreshAuth();
    if (!user) {
      throw new Error('Authentication required');
    }
    token = authUtils.getAccessToken();
  }

  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

/**
 * Get the base API URL
 */
export const getApiUrl = (): string => env.API_URL;

// Create the fetch client using platform-api's enhanced createFetchClient
const _fetchClient = createFetchClient({
  apiUrl: env.API_URL,
  getAuthToken: () => authUtils.getAccessToken(),
  refreshToken: refreshToken,
  onAuthError: () => {
    logout();
  },
  defaultTimeout: 60000,
  enableRetry: true,
  maxRetries: 1,
  showToast: (message: string, options?: { description?: string; duration?: number }) => {
    if (options?.description) {
      toast.warning(message, {
        description: options.description,
        duration: options.duration || 4000,
      });
    } else {
      toast.info(message, {
        duration: options?.duration || 4000,
      });
    }
  },
});

/**
 * Fetch client with admin app configuration
 * 
 * Uses the enhanced createFetchClient from platform-api with:
 * - Token refresh and retry logic
 * - Timeout handling
 * - Error handling
 * - Toast notifications
 */
export const fetchClient = async (
  endpoint: string,
  options: FetchOptions = {}
): Promise<Response> => {
  return _fetchClient(endpoint, options);
};
