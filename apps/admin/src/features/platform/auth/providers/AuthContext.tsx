'use client';

import { User /* IQModulesData */ } from '@/src/features/platform/auth/model/types';
import { usePathname } from 'next/navigation';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import * as authUtils from '@/src/features/platform/auth/utils/auth-utils';
import { azureAuthService, AzureAuthUser } from '@/src/features/platform/integrations/services/azure-auth-service';

interface AuthContextType {
  user: User | null;
  // iqModules: IQModulesData | null; // REMOVED: IQ modules complexity removed
  login: (email: string, password: string) => Promise<boolean>;
  quickLogin: () => Promise<boolean>;
  logout: () => Promise<void>;
  silentLogout: () => Promise<void>;
  isOnAuthPage: boolean;
  getAccessToken: () => string | null;
  isLoadingInitialAuth: boolean;
  // refreshIQModules: () => Promise<void>; // REMOVED: IQ modules complexity removed

  // Azure SSO methods
  loginWithAzure: () => Promise<boolean>;
  azureUser: AzureAuthUser | null;
  isAzureAuthenticated: boolean;
  isBackendAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {

  const [user, setUser] = useState<User | null>(null);
  // const [iqModules, setIqModules] = useState<IQModulesData | null>(null); // REMOVED: IQ modules
  const [isOnAuthPage, setIsOnAuthPage] = useState(false);
  const [isLoadingInitialAuth, setIsLoadingInitialAuth] = useState(true);

  // Azure SSO state
  const [azureUser, setAzureUser] = useState<AzureAuthUser | null>(null);
  const [isAzureAuthenticated, setIsAzureAuthenticated] = useState(false);
  const [isBackendAuthenticated, setIsBackendAuthenticated] = useState(false);

  const pathname = usePathname();

  useEffect(() => {
    setIsOnAuthPage(checkIsOnAuthPage());
  }, [pathname]);

  const checkIsOnAuthPage = () => {
    // Check for auth pages (including OTP verification and Azure redirect) and standalone ask-segs page (not under a slug)
    const isAuthPage = pathname?.startsWith('/auth') ||
      pathname === '/ask-segs' ||  // Only the root ask-segs page, not under a slug
      false;
    console.log('Current pathname:', pathname, 'isAuthPage:', isAuthPage);
    return isAuthPage;
  }



  const login = async (email: string, password: string): Promise<boolean> => {
    const result = await authUtils.login(email, password);
    if (result && result.user) {
      setAccountSlug(result.user.account_slug);
      updateUser(result.user);

      // REMOVED: IQ modules complexity
      // if (result.iqModules) {
      //   updateIQModules(result.iqModules);
      // }

      const redirectPath = result.user.account_slug ? `/${result.user.account_slug}?landing=1` : '/';
      console.log('redirecting to', redirectPath);
      window.location.href = redirectPath;
      return true;
    }

    // If we get here, login failed but didn't throw an error
    throw new Error('Login failed - no user data received');
  }

  const getAccessToken = () => {
    return authUtils.getAccessToken();
  }

  const quickLogin = async (): Promise<boolean> => {
    return await login('test@example.com', 'Test@123');
  }


  const clear = () => {
    authUtils.clear();
    updateUser(null);
    // updateIQModules(null); // REMOVED: IQ modules
    setAccountSlug(undefined);
  }

  const logout = async (): Promise<void> => {
    try {
      console.log('[AuthContext] Starting logout...', { isAzureAuthenticated, isBackendAuthenticated });
      // Check if user is authenticated with Azure
      clear();
      await authUtils.logout();
      window.location.href = '/auth/signin';
    } catch (error) {
      console.error('[AuthContext] Logout failed:', error);

      // Fallback: clear local state and redirect
      clear();
      window.location.href = '/auth/signin';
    }
  }

  const silentLogout = async (): Promise<void> => {
    try {
      console.log('[AuthContext] Starting silent logout...', { isAzureAuthenticated, isBackendAuthenticated });

      if (isAzureAuthenticated) {
        console.log('[AuthContext] Performing Azure silent logout...');
        await azureAuthService.silentLogout();
      } else {
        console.log('[AuthContext] Performing regular silent logout...');
        clear();
        await authUtils.logout();
      }

      // Clear Azure state
      setAzureUser(null);
      setIsAzureAuthenticated(false);
      setIsBackendAuthenticated(false);

      console.log('[AuthContext] Silent logout completed');
    } catch (error) {
      console.error('[AuthContext] Silent logout failed:', error);

      // Fallback: clear local state
      clear();
      setAzureUser(null);
      setIsAzureAuthenticated(false);
      setIsBackendAuthenticated(false);
    }
  }

  // Azure SSO Methods
  const loginWithAzure = async (): Promise<boolean> => {
    try {
      console.log('[AuthContext] Starting Azure login...');
      await azureAuthService.login();
      return true; // Note: actual success is handled in redirect
    } catch (error) {
      console.error('[AuthContext] Azure login failed:', error);
      return false;
    }
  }

  const checkAzureAuthStatus = async () => {
    try {
      const azureAuthenticated = azureAuthService.isAzureAuthenticated();
      const backendAuthenticated = azureAuthService.isBackendAuthenticated();

      setIsAzureAuthenticated(azureAuthenticated);
      setIsBackendAuthenticated(backendAuthenticated);

      if (azureAuthenticated) {
        const currentAzureUser = await azureAuthService.getCurrentUser();
        setAzureUser(currentAzureUser);

        // If user is registered and backend authenticated, sync with regular auth
        if (currentAzureUser?.isRegistered && backendAuthenticated) {
          const cachedUser = authUtils.getCachedUser();
          if (cachedUser) {
            updateUser(cachedUser);
          }
        }
      }
    } catch (error) {
      console.error('[AuthContext] Failed to check Azure auth status:', error);
    }
  }

  const updateUser = async (user: User | null) => {
    setUser(user);
    authStorage.setCachedUser(user);
  }

  // REMOVED: IQ modules complexity
  // const updateIQModules = (modules: IQModulesData | null) => {
  //   setIqModules(modules);
  //   authStorage.setIQModules(modules);
  // }


  const initAuth = async () => {
    const isAuthOrExcludedPage = checkIsOnAuthPage();
    console.log('initAuth - isAuthOrExcludedPage:', isAuthOrExcludedPage, 'pathname:', pathname);

    // Always set loading to false immediately for non-blocking render
    // Auth state will update asynchronously
    setIsLoadingInitialAuth(false);

    // Only check Azure auth status on non-auth pages to avoid duplicate calls
    // Skip if we already have backend authentication (user is already logged in)
    const hasBackendAuth = authUtils.getAccessToken() && authUtils.getCachedUser();
    if (!isAuthOrExcludedPage && !hasBackendAuth) {
      console.log('[AuthContext] Checking Azure auth status...');
      // Run in background, don't await
      checkAzureAuthStatus().catch(err => {
        console.error('[AuthContext] Azure auth check failed:', err);
      });
    } else if (hasBackendAuth) {
      console.log('[AuthContext] Backend auth already present, skipping Azure auth check');
    }

    if (isAuthOrExcludedPage) {
      // On auth pages, clear any stale tokens left from a previous session
      // so notification polling doesn't keep retrying with invalid credentials
      if (!hasBackendAuth) {
        clear();
      }
      return;
    }

    // Check if user is authenticated with Azure and backend
    if (isAzureAuthenticated && isBackendAuthenticated) {
      console.log('[AuthContext] User authenticated with Azure SSO');
      return;
    }

    // if there is a cached user, set it immediately (synchronous)
    const cachedUser = authUtils.getCachedUser();
    if (cachedUser) {
      updateUser(cachedUser);
    }

    // REMOVED: IQ modules complexity
    // const cachedIQModules = authUtils.getIQModules();
    // if (cachedIQModules) {
    //   updateIQModules(cachedIQModules);
    // }

    // REMOVED: IQ modules API call
    // const cachedIQModules = authUtils.getIQModules();
    // if (cachedIQModules) {
    //   updateIQModules(cachedIQModules);
    // }
    // if (!cachedIQModules) {
    //   refreshIQModules().catch(error => {
    //     console.error('Failed to fetch IQ modules during init:', error);
    //   });
    // }

    // if there is no refresh token, clear auth data but don't call logout API on auth pages
    // if there is no refresh token and no Azure auth, clear auth data
    const refreshToken = authUtils.getRefreshToken();
    if (!refreshToken && !isAzureAuthenticated) {
      // Don't call logout API if already on auth page - just clear local data
      clear();
      return;
    }

    // Run token refresh in background
    authUtils.refreshAuth().then(refreshedUser => {
      // if it fails to refresh, clear auth data but don't call logout API on auth pages
      if (refreshedUser) {
        //TODO: Uncomment this once the refresh token bug is solved, for now it is bringing the new user without permissions and roles
        //updateUser(refreshedUser);
      } else {
        console.log('refresh failed, clearing auth data');
        // Don't call logout API if already on auth page - just clear local data
        clear();
      }
    }).catch(err => {
      console.error('[AuthContext] Token refresh failed:', err);
      clear();
    });
  }

  // REMOVED: No longer needed with non-blocking initialization
  // const disableLoadingWithDelay = () => {
  //   setTimeout(() => {
  //     setIsLoadingInitialAuth(false);
  //   }, 200);
  // }

  const setAccountSlug = (accountSlug: string | undefined) => {
    if (accountSlug) {
      document.cookie = `account_slug=${accountSlug}; path=/; max-age=31536000`; // 1 year
    } else {
      document.cookie = `account_slug=; path=/; max-age=0`;
    }
  }

  // REMOVED: IQ modules refresh - endpoint no longer exists
  // const refreshIQModules = async (): Promise<void> => {
  //   try {
  //     const token = authUtils.getAccessToken();
  //     if (!token) return;
  //     const resp = await fetchClient('/auth/iq-modules', {
  //       headers: { Authorization: `Bearer ${token}` }
  //     } as any);
  //     if (!resp.ok) return;
  //     const json = await resp.json().catch(() => null);
  //     const payload = json?.data ?? json;
  //     if (payload && payload.modules) {
  //       updateIQModules(payload);
  //     }
  //   } catch (e) {
  //     console.warn('refreshIQModules failed', e);
  //   }
  // }

  useEffect(() => {
    initAuth();
  }, []);

  const value = {
    user,
    // iqModules, // REMOVED: IQ modules
    isOnAuthPage,
    isLoadingInitialAuth,
    login,
    quickLogin,
    logout,
    silentLogout,
    getAccessToken,
    // refreshIQModules, // REMOVED: IQ modules

    // Azure SSO
    loginWithAzure,
    azureUser,
    isAzureAuthenticated,
    isBackendAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}