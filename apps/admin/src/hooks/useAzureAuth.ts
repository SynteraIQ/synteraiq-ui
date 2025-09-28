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
  const { instance, accounts, inProgress } = useMsal();
  const account = useAccount(accounts[0] || {});
  const isAuthenticated = useIsAuthenticated();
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

  // Handle Azure authentication and backend token exchange
  useEffect(() => {
    const handleAuthentication = async () => {
      if (account && isAuthenticated) {
        try {
          setIsLoading(true);
          setError(null);
          
          // Get Azure access token
          const azureToken = await getAccessToken();
          if (!azureToken) {
            throw new Error('Failed to get Azure access token');
          }
          
          // Exchange with backend
          const backendResponse = await exchangeAzureTokenWithBackend({
            azure_token: azureToken,
            user_info: {
              id: account.homeAccountId,
              email: account.username,
              name: account.name || account.username,
              tenantId: account.tenantId,
            },
          });
          
          // Check if user is registered
          if (backendResponse.user_exists) {
            // Handle registered user
            const registeredResponse = backendResponse as RegisteredUserResponse;
            
            // Store backend tokens
            authStorage.setAccessToken(registeredResponse.access_token);
            authStorage.setRefreshToken(registeredResponse.refresh_token);
            
            // Update user with backend data
            const enhancedUser: AzureAuthUser = {
              id: registeredResponse.user.id,
              email: registeredResponse.user.email,
              name: `${registeredResponse.user.first_name} ${registeredResponse.user.last_name}`.trim(),
              tenantId: account.tenantId,
              first_name: registeredResponse.user.first_name,
              last_name: registeredResponse.user.last_name,
              account_slug: registeredResponse.account.slug,
              account_name: registeredResponse.account.name,
              account_status: registeredResponse.account.status,
              roles: registeredResponse.user.roles,
              permissions: registeredResponse.user.permissions,
            };
            
            setUser(enhancedUser);
            setBackendTokens({
              access_token: registeredResponse.access_token,
              refresh_token: registeredResponse.refresh_token,
            });
            setIsBackendAuthenticated(true);
            
            // Store user in cache (convert to existing User format)
            const cachedUser = {
              user_id: enhancedUser.id,
              email: enhancedUser.email,
              first_name: enhancedUser.first_name,
              last_name: enhancedUser.last_name,
              account_id: registeredResponse.account.id,
              account_slug: enhancedUser.account_slug,
              account_name: enhancedUser.account_name,
              account_status: enhancedUser.account_status as 'trial' | 'active' | 'suspended',
              workspace_id: registeredResponse.workspace?.id || undefined,
              roles: enhancedUser.roles,
              permissions: enhancedUser.permissions,
            };
            authStorage.setCachedUser(cachedUser);
            
            // Set account slug cookie for routing
            if (enhancedUser.account_slug) {
              document.cookie = `account_slug=${enhancedUser.account_slug}; path=/; max-age=31536000`; // 1 year
            }
            
            console.log('[Azure Auth] Registered user authentication complete:', enhancedUser);
            
          } else {
            // Handle unregistered user
            const unregisteredResponse = backendResponse as UnregisteredUserResponse;
            
            console.log('[Azure Auth] User not registered, redirecting to signup:', unregisteredResponse.user_details);
            
            // Store user details in sessionStorage for signup page
            sessionStorage.setItem('azure_user_details', JSON.stringify({
              email: unregisteredResponse.user_details.email,
              first_name: unregisteredResponse.user_details.first_name,
              last_name: unregisteredResponse.user_details.last_name,
              azure_id: unregisteredResponse.user_details.azure_id,
              tenant_id: unregisteredResponse.user_details.tenant_id,
              display_name: unregisteredResponse.user_details.display_name,
              azure_token: azureToken,
            }));
            
            // Set basic user info for display
            const basicUser: AzureAuthUser = {
              id: unregisteredResponse.user_details.azure_id,
              email: unregisteredResponse.user_details.email,
              name: unregisteredResponse.user_details.display_name,
              tenantId: account.tenantId,
              first_name: unregisteredResponse.user_details.first_name,
              last_name: unregisteredResponse.user_details.last_name,
            };
            setUser(basicUser);
            setIsBackendAuthenticated(false);
            
            // Redirect to signup page
            if (isOnAuthPage()) {
              console.log('[Azure Auth] Redirecting to signup page');
              router.push('/auth/signup');
            }
          }
          
        } catch (error: any) {
          console.error('[Azure Auth] Backend authentication failed:', error);
          setError(error.message || 'Backend authentication failed');
          
          // Still set basic Azure user info even if backend fails
          const basicUser: AzureAuthUser = {
            id: account.homeAccountId,
            email: account.username,
            name: account.name || account.username,
            tenantId: account.tenantId,
          };
          setUser(basicUser);
          setIsBackendAuthenticated(false);
        } finally {
          setIsLoading(false);
        }
      } else {
        setUser(null);
        setBackendTokens(null);
        setIsBackendAuthenticated(false);
        authStorage.clearAll();
      }
    };

    handleAuthentication();
  }, [account, isAuthenticated]);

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
    if (!account) return null;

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

