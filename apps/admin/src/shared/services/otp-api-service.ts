/**
 * OTP API Service
 * 
 * Handles OTP send and verify operations for Azure SSO signup flow
 */

import { fetchClient } from '@/src/shared/utils/api-client';

export interface SendOTPRequest {
  email: string;
  user_name: string;
  otp_type: 'azure_sso_signup';
  context?: {
    azure_verified: boolean;
    tenant_id?: string;
  };
}

export interface SendOTPResponse {
  success: boolean;
  data: {
    message: string;
    expires_in_minutes: number;
    otp_type: string;
  };
}

export interface VerifyOTPRequest {
  email: string;
  otp_code: string;
  otp_type: 'azure_sso_signup';
}

export interface VerifyOTPResponse {
  success: boolean;
  data: {
    message: string;
    otp_type: string;
    context?: {
      azure_verified: boolean;
      tenant_id?: string;
    };
  };
}

export interface SignupWithOTPRequest {
  email: string;
  otp_code: string;
  azure_token: string;
  azure_id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  company_name: string;
  slug?: string;
}

export interface SignupWithOTPResponse {
  success: boolean;
  message: string;
  access_token: string;
  refresh_token: string;
  token_type: string;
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
  workspace?: {
    id: string;
    slug: string;
    name: string;
  };
  iq_modules?: {
    available_modules: any[];
    workspace_context: {
      account_slug: string;
      current_workspace: {
        id: string;
        name: string;
        slug: string;
      };
    };
  };
}

export class OTPApiService {
  // Use relative paths since fetchClient already includes the base API URL
  private basePath = '/core';

  /**
   * Send OTP to user's email for Azure SSO signup
   */
  async sendOTP(request: SendOTPRequest): Promise<SendOTPResponse> {
    console.log('[OTP API] Sending OTP request:', { email: request.email, otp_type: request.otp_type });
    
    try {
      const response = await fetchClient(`${this.basePath}/otp/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        authRequired: false, // OTP operations don't require authentication
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        
        // Extract error message from nested detail structure
        let errorMessage = `Failed to send OTP: ${response.status} ${response.statusText}`;
        if (errorData?.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (typeof errorData.detail === 'object' && errorData.detail.message) {
            errorMessage = errorData.detail.message;
          }
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        }
        
        // Create error with the full detail object attached
        const error = new Error(errorMessage) as any;
        error.detail = errorData?.detail;
        error.code = errorData?.detail?.code;
        throw error;
      }

      const data = await response.json();
      console.log('[OTP API] OTP sent successfully');
      
      return data;
    } catch (error) {
      console.error('[OTP API] Failed to send OTP:', error);
      throw error;
    }
  }

  /**
   * Verify OTP code
   */
  async verifyOTP(request: VerifyOTPRequest): Promise<VerifyOTPResponse> {
    console.log('[OTP API] Verifying OTP:', { email: request.email, otp_type: request.otp_type });
    
    try {
      const response = await fetchClient(`${this.basePath}/otp/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        authRequired: false, // OTP operations don't require authentication
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        
        // Extract error message from nested detail structure
        let errorMessage = `Failed to verify OTP: ${response.status} ${response.statusText}`;
        if (errorData?.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (typeof errorData.detail === 'object' && errorData.detail.message) {
            errorMessage = errorData.detail.message;
          }
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        }
        
        // Create error with the full detail object attached
        const error = new Error(errorMessage) as any;
        error.detail = errorData?.detail;
        error.code = errorData?.detail?.code;
        error.remaining_attempts = errorData?.detail?.remaining_attempts;
        throw error;
      }

      const data = await response.json();
      console.log('[OTP API] OTP verified successfully');
      
      return data;
    } catch (error) {
      console.error('[OTP API] Failed to verify OTP:', error);
      throw error;
    }
  }

  /**
   * Complete signup with OTP verification
   */
  async signupWithOTP(request: SignupWithOTPRequest): Promise<SignupWithOTPResponse> {
    console.log('[OTP API] Completing signup with OTP:', { email: request.email });
    
    try {
      const response = await fetchClient(`${this.basePath}/accounts/public/signup-with-sso`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
        authRequired: false, // Signup operations don't require authentication
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        
        // Extract error message from nested detail structure
        let errorMessage = `Failed to complete signup: ${response.status} ${response.statusText}`;
        if (errorData?.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (typeof errorData.detail === 'object' && errorData.detail.message) {
            errorMessage = errorData.detail.message;
          }
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        }
        
        // Create error with the full detail object attached
        const error = new Error(errorMessage) as any;
        error.detail = errorData?.detail;
        error.code = errorData?.detail?.code;
        throw error;
      }

      const data = await response.json();
      console.log('[OTP API] Signup completed successfully');
      
      return data;
    } catch (error) {
      console.error('[OTP API] Failed to complete signup:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const otpApiService = new OTPApiService();
