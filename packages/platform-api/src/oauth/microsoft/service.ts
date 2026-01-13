/**
 * Microsoft OAuth Service
 * 
 * Handles Microsoft OAuth flow using MSAL (Microsoft Authentication Library)
 * OR redirect-based approach for workspace app
 */

import type { OAuthConfig, OAuthTokens, OAuthUserInfo, BackendAuthResponse } from '../types';

// Only import MSAL types if available (peer dependency)
let PublicClientApplication: any;
let AccountInfo: any;
let AuthenticationResult: any;
let Configuration: any;
let LogLevel: any;

try {
  const msal = require('@azure/msal-browser');
  PublicClientApplication = msal.PublicClientApplication;
  AccountInfo = msal.AccountInfo;
  AuthenticationResult = msal.AuthenticationResult;
  Configuration = msal.Configuration;
  LogLevel = msal.LogLevel;
} catch (e) {
  // MSAL not available - will use redirect-based flow
  console.warn('[Microsoft OAuth] MSAL not available, using redirect-based flow');
}

export interface MicrosoftAuthUser {
  azureId: string;
  email: string;
  name: string;
  tenantId: string;
  first_name?: string;
  last_name?: string;
  account_slug?: string;
  account_name?: string;
  account_status?: string;
  roles?: string[];
  permissions?: string[];
  isRegistered: boolean;
}

export class MicrosoftOAuthService {
  private msalInstance: any = null; // eslint-disable-line @typescript-eslint/no-explicit-any
  private currentAccount: any = null; // eslint-disable-line @typescript-eslint/no-explicit-any
  private loginInProgress: boolean = false;
  private config: OAuthConfig;
  private useMsal: boolean;

  constructor(config: OAuthConfig, useMsal: boolean = false) {
    this.config = config;
    this.useMsal = useMsal;
    
    if (this.useMsal) {
      this.initializeMSAL();
    }
  }

  private initializeMSAL(): void {
    try {
      // Dynamic import of MSAL (only if useMsal is true)
      const msal = require('@azure/msal-browser');
      const PublicClientApplication = msal.PublicClientApplication;
      
      if (!this.config.clientId || !this.config.authority) {
        console.warn('[Microsoft OAuth] Missing required configuration for MSAL');
        this.useMsal = false;
        return;
      }

      const msalConfig: any = {
        auth: {
          clientId: this.config.clientId,
          authority: this.config.authority,
          redirectUri: this.config.redirectUri,
          navigateToLoginRequestUrl: false,
        },
        cache: {
          cacheLocation: 'localStorage',
          storeAuthStateInCookie: false,
        },
        system: {
          loggerOptions: {
            loggerCallback: (level: any, message: any, containsPii: any) => {
              if (containsPii) return;
              console.log(`[MSAL] ${message}`);
            },
            piiLoggingEnabled: false,
            logLevel: msal.LogLevel?.Info || 1,
          },
        },
      };

      this.msalInstance = new PublicClientApplication(msalConfig);
    } catch (e) {
      console.warn('[Microsoft OAuth] MSAL not available, using redirect-based flow');
      this.useMsal = false;
    }
  }

  /**
   * Initialize MSAL and handle redirect promise (MSAL mode only)
   */
  async initialize(): Promise<any> {
    if (!this.useMsal || !this.msalInstance) {
      return null;
    }

    await this.msalInstance.initialize();
    
    const response = await this.msalInstance.handleRedirectPromise();
    if (response) {
      console.log('[Microsoft OAuth] Redirect response received');
      this.currentAccount = response.account;
      this.loginInProgress = false;
      return response;
    } else {
      this.loginInProgress = false;
    }

    const accounts = this.msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      this.currentAccount = accounts[0];
      console.log('[Microsoft OAuth] Existing account found');
    }

    return null;
  }

  /**
   * Login with Microsoft
   * - MSAL mode: Redirects using MSAL
   * - Redirect mode: Redirects to backend endpoint
   */
  async login(redirectTo?: string): Promise<void> {
    if (this.useMsal) {
      await this.loginWithMsal();
    } else {
      this.loginWithRedirect(redirectTo);
    }
  }

  /**
   * Login using MSAL (admin app style)
   */
  private async loginWithMsal(): Promise<void> {
    if (!this.msalInstance) {
      throw new Error('MSAL not initialized. Check configuration.');
    }

    if (this.loginInProgress) {
      throw new Error('Authentication is already in progress. Please wait a moment.');
    }

    this.loginInProgress = true;

    const loginRequest = {
      scopes: this.config.scopes || ['openid', 'profile', 'email', 'User.Read'],
      prompt: 'select_account',
    };

    try {
      await this.msalInstance.loginRedirect(loginRequest);
    } catch (error: any) {
      this.loginInProgress = false;
      console.error('[Microsoft OAuth] Login failed:', error);
      
      if (error?.errorCode === 'interaction_in_progress') {
        throw new Error('Authentication is already in progress. Please wait a moment and try again.');
      }
      
      throw error;
    }
  }

  /**
   * Login using redirect to backend (workspace app style)
   */
  private loginWithRedirect(redirectTo?: string): void {
    const apiUrl = this.config.backendUrl.replace('/auth/callback', '');
    const redirectUri = redirectTo || this.config.redirectUri;
    
    // Redirect to backend Microsoft OAuth endpoint
    const microsoftLoginUrl = `${apiUrl}/auth/microsoft/login?redirect_to=${encodeURIComponent(redirectUri)}`;
    window.location.href = microsoftLoginUrl;
  }

  /**
   * Get current authenticated account (MSAL mode only)
   */
  getCurrentAccount(): any { // eslint-disable-line @typescript-eslint/no-explicit-any
    return this.currentAccount;
  }

  /**
   * Get Microsoft tokens (MSAL mode only)
   */
  async getTokens(): Promise<OAuthTokens | null> {
    if (!this.useMsal || !this.msalInstance || !this.currentAccount) {
      return null;
    }

    try {
      const loginRequest = {
        scopes: this.config.scopes || ['openid', 'profile', 'email', 'User.Read'],
        account: this.currentAccount,
      };

      const response = await this.msalInstance.acquireTokenSilent(loginRequest);

      return {
        accessToken: response.accessToken,
        idToken: response.idToken,
        expiresOn: response.expiresOn || new Date(),
      };
    } catch (error) {
      console.error('[Microsoft OAuth] Failed to acquire tokens silently:', error);
      return null;
    }
  }

  /**
   * Handle OAuth callback from URL parameters (redirect mode)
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

  /**
   * Exchange Microsoft tokens with backend (MSAL mode only)
   */
  async exchangeTokensWithBackend(azureTokens: OAuthTokens): Promise<BackendAuthResponse> {
    if (!this.useMsal) {
      throw new Error('Token exchange only available in MSAL mode');
    }

    const { exchangeMicrosoftTokenWithBackend } = await import('./backend-api');
    
    if (!this.currentAccount) {
      throw new Error('No authenticated account');
    }

    const userInfo: OAuthUserInfo = {
      id: this.currentAccount.homeAccountId,
      email: this.currentAccount.username,
      name: this.currentAccount.name || this.currentAccount.username,
      tenantId: this.currentAccount.tenantId,
    };

    return exchangeMicrosoftTokenWithBackend({
      azure_token: azureTokens.accessToken,
      user_info: userInfo,
    }, this.config.backendUrl);
  }

  /**
   * Logout from Microsoft
   */
  async logout(): Promise<void> {
    if (this.useMsal && this.msalInstance) {
      if (this.currentAccount) {
        await this.msalInstance.logoutRedirect({
          account: this.currentAccount,
        });
      } else {
        await this.msalInstance.logoutRedirect();
      }
      this.currentAccount = null;
    }
    this.loginInProgress = false;
  }
}
