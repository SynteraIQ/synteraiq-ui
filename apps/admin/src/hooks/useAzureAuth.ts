/**
 * Step 5: Basic Azure Authentication Hook
 * 
 * Simple hook that provides Azure SSO functionality
 */

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useMsal, useAccount, useIsAuthenticated } from '@azure/msal-react';
import { loginRequest } from '@/src/config/azure-config';
import { exchangeAzureTokenWithBackend, BackendAuthResponse, RegisteredUserResponse, UnregisteredUserResponse } from '@/src/services/azure-backend-api';
import { authStorage } from '@/src/features/auth/utils/auth-storage';

export interface AzureAuthUser {
  id: string;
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
}

export interface BackendTokens {
  access_token: string;
  refresh_token: string;
}

export function useAzureAuth() {
  // Handle case where MSAL is not initialized yet
  let instance, accounts, inProgress, account, isAuthenticated;
  
  try {
    const msalData = useMsal();
    instance = msalData.instance;
    accounts = msalData.accounts;
    inProgress = msalData.inProgress;
    account = useAccount(accounts[0] || {});
    isAuthenticated = useIsAuthenticated();
  } catch (error) {
    // MSAL not ready yet, use fallback values
    console.log('[Azure Auth Hook] MSAL not ready, using fallback values');
    instance = null;
    accounts = [];
    inProgress = 'none';
    account = null;
    isAuthenticated = false;
  }
  
  const router = useRouter();
  const pathname = usePathname();
  
  const [user, setUser] = useState<AzureAuthUser | null>(null);
  const [backendTokens, setBackendTokens] = useState<BackendTokens | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBackendAuthenticated, setIsBackendAuthenticated] = useState(false);

  // Helper function to check if we're on an auth page
  const isOnAuthPage = () => {
    return pathname?.startsWith('/auth') || false;
  };

  // Handle Azure authentication state (but don't automatically call backend)
  useEffect(() => {
    const handleAuthentication = async () => {
      // Check if we have backend authentication from storage (independent of Azure MSAL)
      const cachedUser = authStorage.getCachedUser();
      const accessToken = authStorage.getAccessToken();
      
      if (cachedUser && accessToken) {
        // User is authenticated with backend (from signup or previous session)
        console.log('[Azure Auth] Backend authentication found in storage:', cachedUser);
        
        const backendUser: AzureAuthUser = {
          id: cachedUser.user_id || '',
          email: cachedUser.email,
          name: `${cachedUser.first_name} ${cachedUser.last_name}`.trim(),
          tenantId: '', // Not needed for backend-only auth
          first_name: cachedUser.first_name,
          last_name: cachedUser.last_name,
          account_slug: cachedUser.account_slug,
          account_name: cachedUser.account_name,
          account_status: cachedUser.account_status,
          roles: cachedUser.roles,
          permissions: cachedUser.permissions,
        };
        
        setUser(backendUser);
        setBackendTokens({
          access_token: accessToken,
          refresh_token: authStorage.getRefreshToken() || '',
        });
        setIsBackendAuthenticated(true);
        
        console.log('[Azure Auth] User authenticated via backend tokens');
      } else if (account && isAuthenticated) {
        // Only Azure MSAL auth, no backend auth yet
        console.log('[Azure Auth] Azure MSAL authentication found, no backend auth');
        
        const basicUser: AzureAuthUser = {
          id: account.homeAccountId,
          email: account.username,
          name: account.name || account.username,
          tenantId: account.tenantId,
        };
        setUser(basicUser);
        setIsBackendAuthenticated(false);
      } else {
        // No authentication at all
        console.log('[Azure Auth] No authentication found');
        setUser(null);
        setBackendTokens(null);
        setIsBackendAuthenticated(false);
      }
    };

    handleAuthentication();
  }, [account, isAuthenticated]);

  // Additional effect to check backend authentication on mount (for cases where MSAL isn't active)
  useEffect(() => {
    const checkBackendAuth = () => {
      const cachedUser = authStorage.getCachedUser();
      const accessToken = authStorage.getAccessToken();
      
      // Only set backend auth if we don't already have it set and tokens exist
      if (cachedUser && accessToken && !isBackendAuthenticated) {
        console.log('[Azure Auth] Found backend tokens on mount, setting authentication');
        
        const backendUser: AzureAuthUser = {
          id: cachedUser.user_id || '',
          email: cachedUser.email,
          name: `${cachedUser.first_name} ${cachedUser.last_name}`.trim(),
          tenantId: '', // Not needed for backend-only auth
          first_name: cachedUser.first_name,
          last_name: cachedUser.last_name,
          account_slug: cachedUser.account_slug,
          account_name: cachedUser.account_name,
          account_status: cachedUser.account_status,
          roles: cachedUser.roles,
          permissions: cachedUser.permissions,
        };
        
        setUser(backendUser);
        setBackendTokens({
          access_token: accessToken,
          refresh_token: authStorage.getRefreshToken() || '',
        });
        setIsBackendAuthenticated(true);
      }
    };

    // Check immediately on mount
    checkBackendAuth();
  }, []); // Empty dependency array - only run on mount

  // Handle redirects based on authentication state
  useEffect(() => {
    // Don't redirect during loading or if MSAL is in progress
    if (isLoading || inProgress !== 'none') {
      return;
    }

    // If backend authenticated and on auth page, redirect to dashboard
    if (isBackendAuthenticated && isOnAuthPage()) {
      const redirectPath = user?.account_slug ? `/${user.account_slug}` : '/';
      console.log('[Azure Auth] Backend authenticated, redirecting to:', redirectPath);
      router.push(redirectPath);
      return;
    }

    // If not authenticated (neither Azure nor backend) and not on auth page, redirect to signin
    if (!isAuthenticated && !isBackendAuthenticated && !isOnAuthPage()) {
      console.log('[Azure Auth] Not authenticated, redirecting to signin');
      router.push('/auth/signin');
      return;
    }
  }, [isBackendAuthenticated, isAuthenticated, isLoading, inProgress, user?.account_slug, pathname, router]);

  // Login function
  const login = async () => {
    if (!instance) {
      setError('Azure authentication not initialized');
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      console.log('[Azure Auth] Starting login...');
      
      await instance.loginRedirect(loginRequest);
    } catch (error: any) {
      console.error('[Azure Auth] Login failed:', error);
      setError(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    if (!instance) {
      setError('Azure authentication not initialized');
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      console.log('[Azure Auth] Starting logout...');
      
      await instance.logoutRedirect({
        postLogoutRedirectUri: window.location.origin,
      });
    } catch (error: any) {
      console.error('[Azure Auth] Logout failed:', error);
      setError(error.message || 'Logout failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Get access token
  const getAccessToken = async () => {
    if (!account || !instance) return null;

    try {
      const response = await instance.acquireTokenSilent({
        scopes: loginRequest.scopes,
        account: account,
      });
      
      console.log('[Azure Auth] Access token acquired');
      return response.idToken;
    } catch (error: any) {
      console.error('[Azure Auth] Failed to get access token:', error);
      return null;
    }
  };

  return {
    // State
    user,
    isAuthenticated, // Azure authentication
    isBackendAuthenticated, // Backend authentication
    backendTokens,
    isLoading,
    error,
    
    // Actions
    login,
    logout,
    getAccessToken,
    
    // Backend token access
    getBackendAccessToken: () => backendTokens?.access_token || authStorage.getAccessToken(),
    
    // Clear error
    clearError: () => setError(null),
    
    // Raw MSAL data (for debugging)
    msalAccount: account,
    msalInProgress: inProgress,
  };
}

