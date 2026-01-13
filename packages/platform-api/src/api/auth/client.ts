/**
 * Auth API Client
 * 
 * Simple auth functions that can be used by both apps
 */

import type {
  LoginRequest,
  LoginResponse,
  AuthMeResponse,
  LogoutResponse,
} from './types';

import type { FetchClient } from '../../utils/types';

/**
 * Create auth API client functions
 */
export function createAuthClient(fetchClient: FetchClient) {
  return {
    /**
     * Login with email and password
     */
    async login(request: LoginRequest): Promise<LoginResponse> {
      const response = await fetchClient('/auth/login', {
        method: 'POST',
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        
        // Handle nested error structure
        let errorMessage = 'Login failed';
        let errorCode = 'LOGIN_ERROR';
        
        if (errorData?.detail) {
          if (typeof errorData.detail === 'object') {
            errorMessage = errorData.detail.message || errorMessage;
            errorCode = errorData.detail.code || errorCode;
          } else if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          }
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        }
        
        const error: any = new Error(errorMessage);
        error.statusCode = response.status;
        error.code = errorCode;
        throw error;
      }

      return response.json();
    },

    /**
     * Get current user info
     * Handles both wrapped responses ({success, data, message}) and flat responses
     */
    async getAuthMe(): Promise<AuthMeResponse> {
      const response = await fetchClient('/auth/me');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail || errorData?.message || 'Failed to fetch user info';
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      // Handle wrapped response format: {success: true, data: {...}, message: "..."}
      if (data && typeof data === 'object' && 'data' in data && data.success !== undefined) {
        return data.data as AuthMeResponse;
      }
      
      // Handle flat response format: {id, email, first_name, ...}
      return data as AuthMeResponse;
    },

    /**
     * Logout
     */
    async logout(): Promise<LogoutResponse> {
      const response = await fetchClient('/auth/logout', {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail || errorData?.message || 'Logout failed';
        throw new Error(errorMessage);
      }

      return response.json();
    },
  };
}

