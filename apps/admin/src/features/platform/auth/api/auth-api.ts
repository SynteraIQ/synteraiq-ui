/**
 * Auth API Client for Admin App
 * 
 * Note: The backend returns wrapped responses ({success, data, message}) which differ
 * from platform-api's expected flat format. We keep the existing implementation
 * that matches the backend response format, but could migrate to platform-api
 * createAuthClient in the future with adapter functions.
 */

import { fetchClient } from "@/src/features/platform/common/utils/api-client";
import type { LoginRequest, LoginResponse, RefreshTokenResponse, AuthMeResponse } from "../model/types";

/**
 * Get current user info
 */
export const fetchAuthMe = async (): Promise<AuthMeResponse> => {
  const response = await fetchClient('/auth/me');

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.detail || data?.message || 'Failed to fetch auth me');
  }

  return data;
};

/**
 * Login with email and password
 */
export const mutateLogin = async ({ email, password }: LoginRequest): Promise<LoginResponse> => {
  const response = await fetchClient('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    authRequired: false, // Quick login does not require auth
  });

  // Quick login response received
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    
    // Handle nested error structure: {"detail": {"message": "...", "code": "..."}}
    let errorMessage = 'Login failed';
    let errorCode = 'LOGIN_ERROR';
    
    if (errorData?.detail) {
      // If detail is an object with message/code
      if (typeof errorData.detail === 'object') {
        errorMessage = errorData.detail.message || errorMessage;
        errorCode = errorData.detail.code || errorCode;
      } 
      // If detail is a string
      else if (typeof errorData.detail === 'string') {
        errorMessage = errorData.detail;
      }
    } else if (errorData?.message) {
      errorMessage = errorData.message;
    }
    
    // Create a proper error object with all the info the UI needs
    const error: any = new Error(errorMessage);
    error.statusCode = response.status;
    error.code = errorCode;
    throw error;
  }

  const data = await response.json();
  return data;
};

/**
 * Logout
 */
export const mutateLogout = async (): Promise<boolean> => {
  const response = await fetchClient('/auth/logout', {
    method: 'POST',
    authRequired: false, // Logout should not require auth to avoid infinite loops
    logoutOnAuthError: false, // Don't trigger logout logic when logging out
  });

  if (!response.ok) {
    let errorMessage = 'Logout failed';
    try {
      const errorData = await response.json();
      errorMessage = errorData?.detail || errorData?.message || errorMessage;
    } catch {
      // If JSON parsing fails, use default error message
    }
    throw new Error(errorMessage);
  }

  return true;
};

/**
 * Refresh access token
 * Note: This is not part of createAuthClient, so we keep the custom implementation
 */
export const mutateRefreshToken = async ({ refresh_token }: { refresh_token: string }): Promise<RefreshTokenResponse> => {
  const response = await fetchClient('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refresh_token }),
    authRequired: false,
  });

  if (!response.ok) {
    let errorMessage = 'Refresh token failed';
    try {
      const errorData = await response.json();
      errorMessage = errorData?.detail || errorData?.message || errorMessage;
    } catch {
      // If JSON parsing fails, use default error message
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  return data;
};
