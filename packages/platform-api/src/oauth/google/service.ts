/**
 * Google OAuth Service
 * 
 * Handles Google OAuth flow using redirect-based approach (ChatGPT-style)
 * For workspace app, we use backend endpoints that handle the OAuth flow
 */

import type { OAuthConfig, OAuthUserInfo } from '../types';

export interface GoogleAuthUser {
  googleId: string;
  email: string;
  name: string;
  first_name?: string;
  last_name?: string;
  account_slug?: string;
  account_name?: string;
  account_status?: string;
  roles?: string[];
  permissions?: string[];
  isRegistered: boolean;
}

export class GoogleOAuthService {
  private config: OAuthConfig;

  constructor(config: OAuthConfig) {
    this.config = config;
  }

  /**
   * Initiate Google OAuth login by redirecting to backend
   * Backend will handle the OAuth flow and redirect back with tokens
   */
  login(redirectTo?: string): void {
    const apiUrl = this.config.backendUrl.replace('/auth/callback', ''); // Get base API URL
    const redirectUri = redirectTo || this.config.redirectUri;
    
    // Redirect to backend Google OAuth endpoint
    // Backend endpoint: GET /auth/google/login?redirect_to=<frontend_redirect_uri>
    const googleLoginUrl = `${apiUrl}/auth/google/login?redirect_to=${encodeURIComponent(redirectUri)}`;
    window.location.href = googleLoginUrl;
  }

  /**
   * Handle OAuth callback from URL parameters
   * Called after backend redirects back to frontend with tokens
   */
  handleCallback(): {
    accessToken?: string;
    refreshToken?: string;
    redirectTo?: string;
    error?: string;
  } {
    const params = new URLSearchParams(window.location.search);
    
    return {
      accessToken: params.get('access_token') || undefined,
      refreshToken: params.get('refresh_token') || undefined,
      redirectTo: params.get('redirect_to') || undefined,
      error: params.get('error') || undefined,
    };
  }

  /**
   * Clear callback parameters from URL
   */
  clearCallbackParams(): void {
    const url = new URL(window.location.href);
    url.searchParams.delete('access_token');
    url.searchParams.delete('refresh_token');
    url.searchParams.delete('redirect_to');
    url.searchParams.delete('error');
    url.searchParams.delete('code');
    url.searchParams.delete('state');
    
    window.history.replaceState({}, '', url.toString());
  }
}
