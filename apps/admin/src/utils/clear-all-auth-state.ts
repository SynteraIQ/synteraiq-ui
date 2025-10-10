/**
 * Utility to completely clear all authentication state
 * 
 * Use this when:
 * - Azure SSO callback failed (backend down)
 * - User has zombie/partial authentication
 * - Permissions not loading correctly
 * - Any auth state corruption
 */

export function clearAllAuthState(): void {
  console.log('[Auth Cleanup] Clearing ALL authentication state...');
  
  // 1. Clear localStorage auth data
  const localStorageKeys = [
    'token',
    'access_token',
    'refresh_token',
    'refreshToken',
    'user',
    'cached_user',
    'iq_modules',
    'account_slug',
    'workspace_slug',
    'azure_user',
    'azure_tokens',
    'backend_tokens',
  ];
  
  localStorageKeys.forEach(key => {
    if (localStorage.getItem(key)) {
      console.log(`[Auth Cleanup] Removing localStorage: ${key}`);
      localStorage.removeItem(key);
    }
  });
  
  // 2. Clear sessionStorage (Azure errors, temp states)
  const sessionStorageKeys = [
    'azure_auth_error',
    'azure_user_details',
    'azure_backend_auth_completed',
    'token',
    'user',
    'iq_modules',
  ];
  
  sessionStorageKeys.forEach(key => {
    if (sessionStorage.getItem(key)) {
      console.log(`[Auth Cleanup] Removing sessionStorage: ${key}`);
      sessionStorage.removeItem(key);
    }
  });
  
  // 3. Clear MSAL interaction state (Azure SSO specific)
  try {
    const sessionKeys = Object.keys(sessionStorage);
    sessionKeys.forEach(key => {
      if (key.includes('interaction.status') || 
          key.includes('interaction_status') ||
          key.includes('msal.') ||
          key.includes('msal-')) {
        console.log(`[Auth Cleanup] Removing MSAL state: ${key}`);
        sessionStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.warn('[Auth Cleanup] Failed to clear MSAL state:', error);
  }
  
  // 4. Clear cookies
  try {
    document.cookie.split(';').forEach(cookie => {
      const cookieName = cookie.split('=')[0].trim();
      if (cookieName.includes('token') || 
          cookieName.includes('auth') || 
          cookieName === 'account_slug') {
        console.log(`[Auth Cleanup] Clearing cookie: ${cookieName}`);
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      }
    });
  } catch (error) {
    console.warn('[Auth Cleanup] Failed to clear cookies:', error);
  }
  
  console.log('[Auth Cleanup] ✅ All authentication state cleared');
}

/**
 * Check if user has zombie auth state (partial authentication)
 */
export function hasZombieAuthState(): boolean {
  // Check for Azure error from failed callback
  const azureError = sessionStorage.getItem('azure_auth_error');
  if (azureError) {
    console.warn('[Auth Check] Found Azure auth error:', azureError);
    return true;
  }
  
  // Check for cached user without proper token
  const cachedUser = localStorage.getItem('user') || localStorage.getItem('cached_user');
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  
  if (cachedUser && !token) {
    console.warn('[Auth Check] Found cached user without token');
    return true;
  }
  
  // Check for MSAL interaction errors
  const sessionKeys = Object.keys(sessionStorage);
  const hasInteractionError = sessionKeys.some(key => 
    (key.includes('msal') || key.includes('interaction')) && 
    sessionStorage.getItem(key)?.includes('error')
  );
  
  if (hasInteractionError) {
    console.warn('[Auth Check] Found MSAL interaction error');
    return true;
  }
  
  return false;
}

