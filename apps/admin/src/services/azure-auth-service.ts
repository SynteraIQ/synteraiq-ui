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
import { msalConfig, loginRequest, azureConfig } from '@/src/config/azure-config';
import { authStorage } from '@/src/features/auth/utils/auth-storage';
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
      return this.handleAuthenticationResult(response);
    }

    // Check for existing account
    const accounts = this.msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      this.currentAccount = accounts[0];
      console.log('[Azure Auth Service] Existing account found:', this.currentAccount);
    }
  }

  /**
   * Login with Azure SSO
   */
  async login(): Promise<AzureAuthUser | null> {
    try {
      console.log('[Azure Auth Service] Starting Azure login...');
      
      const response = await this.msalInstance.loginRedirect(loginRequest);
      // Note: loginRedirect doesn't return a response, it redirects
      // The actual handling happens in handleRedirectPromise after redirect
      return null;
    } catch (error) {
      console.error('[Azure Auth Service] Login failed:', error);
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
}

// Export singleton instance
export const azureAuthService = new AzureAuthService();
