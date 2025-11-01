/**
 * Magic Link API Service
 * 
 * Handles magic link authentication for passwordless login
 * - Send magic link to user's email
 * - Verify magic link token
 * - Complete signup for new users
 */

import { fetchClient } from '@/src/shared/utils/api-client';

export interface SendMagicLinkRequest {
  email: string;
  user_name?: string;
  link_type?: string;
  redirect_path?: string;
  context?: Record<string, any>;
}

export interface SendMagicLinkResponse {
  success: boolean;
  message: string;
  expires_in_minutes: number;
  link_type: string;
}

export interface VerifyMagicLinkRequest {
  token: string;
}

// Response for existing users
export interface VerifyMagicLinkExistingUserResponse {
  success: boolean;
  message: string;
  user_exists: true;
  email: string;
  link_type: string;
  
  // Authentication tokens
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  
  // User data
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    status: string;
    email_verified: boolean;
    created_at: string;
    roles?: string[];
    permissions?: string[];
  };
  
  // Account data
  account: {
    id: string;
    name: string;
    slug: string;
    status: string;
    country?: string;
    currency?: string;
    timezone?: string;
  };
  
  // Workspace data
  workspace?: {
    id: string;
    name: string;
    slug: string;
  };
  
  // IQ Modules catalog
  iq_modules?: {
    modules: any[];
    workspace_context: any;
    user_context: any;
  };
  
  redirect_path?: string;
}

// Response for new users requiring registration
export interface VerifyMagicLinkNewUserResponse {
  success: boolean;
  message: string;
  user_exists: false;
  email: string;
  user_name?: string;
  link_type: string;
  registration_required: true;
  signup_token: string;  // Secure token for signup (different from magic link token)
  expires_in_minutes: number;  // Signup token expiry
  context?: Record<string, any>;
  redirect_path?: string;
  next_steps: {
    step: string;
    endpoint: string;
    description: string;
  };
}

export type VerifyMagicLinkResponse = 
  | VerifyMagicLinkExistingUserResponse 
  | VerifyMagicLinkNewUserResponse;

export interface CompleteMagicLinkSignupRequest {
  token: string;
  first_name?: string;
  last_name?: string;
  password?: string;
  company_name?: string;
  slug?: string;
  country?: string;
  currency?: string;
  timezone?: string;
  language?: string;
}

export interface CompleteMagicLinkSignupResponse {
  success: boolean;
  message: string;
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    status: string;
    email_verified: boolean;
    created_at: string;
    roles?: string[];
    permissions?: string[];
  };
  
  account: {
    id: string;
    name: string;
    slug: string;
    status: string;
    country?: string;
    currency?: string;
    timezone?: string;
  };
  
  workspace?: {
    id: string;
    name: string;
    slug: string;
  };
  
  iq_modules?: {
    modules: any[];
    workspace_context: any;
    user_context: any;
  };
}

export class MagicLinkApiService {
  private basePath = '/core/magic-link';

  /**
   * Extract error details from API response
   */
  private extractError(errorData: any, response: Response): { message: string; code?: string } {
    let errorMessage = `Request failed: ${response.status} ${response.statusText}`;
    let errorCode: string | undefined;

    if (errorData?.message) {
      errorMessage = errorData.message;
      errorCode = errorData.code;
    } else if (errorData?.detail) {
      if (typeof errorData.detail === 'string') {
        errorMessage = errorData.detail;
      } else if (typeof errorData.detail === 'object') {
        errorMessage = errorData.detail.message || errorMessage;
        errorCode = errorData.detail.code;
      }
    }

    // Handle specific status codes with default messages
    if (!errorData) {
      if (response.status === 429) {
        errorMessage = 'Too many requests. Please wait a few minutes and try again.';
        errorCode = 'RATE_LIMIT_EXCEEDED';
      } else if (response.status === 503) {
        errorMessage = 'Service temporarily unavailable. Please try again later.';
        errorCode = 'SERVICE_UNAVAILABLE';
      } else if (response.status >= 500) {
        errorMessage = 'Server error occurred. Please try again later.';
        errorCode = 'SERVER_ERROR';
      }
    }

    return { message: errorMessage, code: errorCode };
  }

  /**
   * Send magic link to user's email
   */
  async sendMagicLink(request: SendMagicLinkRequest): Promise<SendMagicLinkResponse> {
    console.log('[Magic Link API] Sending magic link request:', { 
      email: request.email, 
      link_type: request.link_type 
    });
    
    try {
      const response = await fetchClient(`${this.basePath}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: request.email,
          user_name: request.user_name,
          link_type: request.link_type || 'email_login',
          redirect_path: request.redirect_path,
          context: request.context,
        }),
        authRequired: false,
        showNetworkErrorToast: true, // Show user-friendly network errors
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const { message, code } = this.extractError(errorData, response);
        
        const error = new Error(message) as any;
        error.code = code;
        error.statusCode = response.status;
        error.details = errorData;
        throw error;
      }

      const data = await response.json();
      console.log('[Magic Link API] Magic link sent successfully');
      
      return data;
    } catch (error: any) {
      console.error('[Magic Link API] Failed to send magic link:', error);
      
      // Handle network errors specifically
      if (error.name === 'NetworkError' || error.message === 'Network connectivity issue') {
        const networkError = new Error('Network error. Please check your internet connection and try again.') as any;
        networkError.code = 'NETWORK_ERROR';
        networkError.statusCode = 0;
        networkError.isNetworkError = true;
        throw networkError;
      }
      
      throw error;
    }
  }

  /**
   * Verify magic link token
   */
  async verifyMagicLink(request: VerifyMagicLinkRequest): Promise<VerifyMagicLinkResponse> {
    console.log('[Magic Link API] Verifying magic link token');
    
    try {
      const response = await fetchClient(`${this.basePath}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: request.token }),
        authRequired: false,
        showNetworkErrorToast: true,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const { message, code } = this.extractError(errorData, response);
        
        const error = new Error(message) as any;
        error.code = code;
        error.statusCode = response.status;
        error.details = errorData;
        throw error;
      }

      const data = await response.json();
      console.log('[Magic Link API] Magic link verified successfully:', {
        user_exists: data.user_exists,
        email: data.email
      });
      
      return data;
    } catch (error: any) {
      console.error('[Magic Link API] Failed to verify magic link:', error);
      
      // Handle network errors
      if (error.name === 'NetworkError' || error.message === 'Network connectivity issue') {
        const networkError = new Error('Network error. Please check your internet connection.') as any;
        networkError.code = 'NETWORK_ERROR';
        networkError.statusCode = 0;
        networkError.isNetworkError = true;
        throw networkError;
      }
      
      throw error;
    }
  }

  /**
   * Complete signup with magic link token (for new users)
   */
  async completeMagicLinkSignup(
    request: CompleteMagicLinkSignupRequest
  ): Promise<CompleteMagicLinkSignupResponse> {
    console.log('[Magic Link API] Completing magic link signup');
    
    try {
      const response = await fetchClient(`${this.basePath}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        authRequired: false,
        showNetworkErrorToast: true,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const { message, code } = this.extractError(errorData, response);
        
        const error = new Error(message) as any;
        error.code = code;
        error.statusCode = response.status;
        error.details = errorData;
        throw error;
      }

      const data = await response.json();
      console.log('[Magic Link API] Signup completed successfully');
      
      return data;
    } catch (error: any) {
      console.error('[Magic Link API] Failed to complete signup:', error);
      
      // Handle network errors
      if (error.name === 'NetworkError' || error.message === 'Network connectivity issue') {
        const networkError = new Error('Network error. Please check your internet connection and try again.') as any;
        networkError.code = 'NETWORK_ERROR';
        networkError.statusCode = 0;
        networkError.isNetworkError = true;
        throw networkError;
      }
      
      throw error;
    }
  }
}

// Export singleton instance
export const magicLinkApiService = new MagicLinkApiService();

