/**
 * Step 2: Basic Azure MSAL Configuration
 * 
 * Simple configuration to get MSAL working
 */

import { env } from '@/src/features/platform/common/config/env';

export const azureConfig = {
  // Azure AD App Registration details
  clientId: env.AZURE_CLIENT_ID,
  authority: `https://login.microsoftonline.com/${env.AZURE_TENANT_ID}`,
  
  // Redirect URIs - constructed from base URL and paths
  redirectUri: `${env.BASE_URL}${env.AZURE_REDIRECT_PATH}`,
  postLogoutRedirectUri: `${env.BASE_URL}${env.AZURE_LOGOUT_PATH}`,
  
  // Basic scopes for authentication
  scopes: ['openid', 'profile', 'email', 'User.Read', 'DelegatedPermissionGrant.ReadWrite.All'],
  
  // Backend API configuration
  backendUrl: `${env.API_URL}/auth/callback`,
};

// Basic MSAL configuration object
export const msalConfig = {
  auth: {
    clientId: azureConfig.clientId,
    authority: azureConfig.authority,
    redirectUri: azureConfig.redirectUri,
    postLogoutRedirectUri: azureConfig.postLogoutRedirectUri,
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
      logLevel: 1, // Info level
    },
  },
};

// Login request configuration
export const loginRequest = {
  scopes: azureConfig.scopes,
  prompt: 'select_account',
};

console.log('[Azure Config] Configuration loaded:', {
  clientId: azureConfig.clientId,
  authority: azureConfig.authority,
  backendUrl: azureConfig.backendUrl,
});
