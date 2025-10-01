/**
 * Step 2: Basic Azure MSAL Configuration
 * 
 * Simple configuration to get MSAL working
 */

export const azureConfig = {
  // Azure AD App Registration details
  clientId: '0acf4d56-e298-47a0-a0de-a2b4b78bdb69',
  authority: 'https://login.microsoftonline.com/4560f567-bd87-4ab4-9122-16a16b37f210',
  
  // Redirect URIs - explicit URLs for Next.js compatibility
  redirectUri: 'http://localhost:3000/auth/redirect',
  postLogoutRedirectUri: 'http://localhost:3000/auth/signin',
  
  // Basic scopes for authentication
  scopes: ['openid', 'profile', 'email', 'User.Read'],
  
  // Backend API configuration
  backendUrl: 'http://localhost:8000/api/v1/auth/callback',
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
