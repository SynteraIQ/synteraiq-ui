'use client';

import { User, IQModulesData } from '@/src/features/auth/model/types';
import { usePathname } from 'next/navigation';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { authStorage } from '../features/auth/utils/auth-storage';
import { fetchClient } from '@/src/utils/api-client';
import * as authUtils from '../features/auth/utils/auth-utils';
import { azureAuthService, AzureAuthUser } from '@/src/services/azure-auth-service';
import { hasZombieAuthState, clearAllAuthState } from '@/src/utils/clear-all-auth-state';

interface AuthContextType {
  user: User | null;
  iqModules: IQModulesData | null;
  login: (email: string, password: string) => Promise<boolean>;
  quickLogin: () => Promise<boolean>;
  logout: () => Promise<void>;
  silentLogout: () => Promise<void>;
  isOnAuthPage: boolean;
  getAccessToken: () => string | null;
  isLoadingInitialAuth: boolean;
  refreshIQModules: () => Promise<void>;
  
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
  const [iqModules, setIqModules] = useState<IQModulesData | null>(null);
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

      // Update IQ modules if available
      if (result.iqModules) {
        updateIQModules(result.iqModules);
      }

      const redirectPath = result.user.account_slug ? `/${result.user.account_slug}` : '/';
      console.log('redirecting to', redirectPath);
      window.location.href = redirectPath;
      return true;
    }
    return false;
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
    updateIQModules(null);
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

  const updateIQModules = (modules: IQModulesData | null) => {
    setIqModules(modules);
    authStorage.setIQModules(modules);
  }


  const initAuth = async () => {
    setIsLoadingInitialAuth(true);
    const isAuthOrExcludedPage = checkIsOnAuthPage();
    console.log('initAuth - isAuthOrExcludedPage:', isAuthOrExcludedPage, 'pathname:', pathname);
    
    // DETECT AND CLEAR ZOMBIE AUTH STATE
    // This happens when Azure SSO login failed (backend down) but left partial state
    if (hasZombieAuthState()) {
      console.warn('[AuthContext] Zombie auth state detected! Clearing all auth data...');
      clearAllAuthState();
      setIsLoadingInitialAuth(false);
      
      // Redirect to login page if not already there
      if (!isAuthOrExcludedPage) {
        console.log('[AuthContext] Redirecting to login after zombie state cleanup');
        window.location.href = '/auth/signin?message=Session expired. Please login again.';
      }
      return;
    }
    
    // Only check Azure auth status on non-auth pages to avoid duplicate calls
    // Skip if we already have backend authentication (user is already logged in)
    const hasBackendAuth = authUtils.getAccessToken() && authUtils.getCachedUser();
    if (!isAuthOrExcludedPage && !hasBackendAuth) {
      console.log('[AuthContext] Checking Azure auth status...');
      await checkAzureAuthStatus();
    } else if (hasBackendAuth) {
      console.log('[AuthContext] Backend auth already present, skipping Azure auth check');
    }
    
    if (isAuthOrExcludedPage) {
      setIsLoadingInitialAuth(false);
      return;
    }

    // Check if user is authenticated with Azure and backend
    if (isAzureAuthenticated && isBackendAuthenticated) {
      console.log('[AuthContext] User authenticated with Azure SSO');
      setIsLoadingInitialAuth(false);
      return;
    }

    // if there is a cached user, set it
    const cachedUser = authUtils.getCachedUser();
    if (cachedUser) {
      updateUser(cachedUser);
    }

    // Load cached IQ modules
    const cachedIQModules = authUtils.getIQModules();
    if (cachedIQModules) {
      updateIQModules(cachedIQModules);
    }

    // Only fetch IQ modules if we don't have them cached
    // This prevents unnecessary API calls on every page load
    if (!cachedIQModules) {
      console.log('[AuthContext] No cached IQ modules found, fetching from API...');
      refreshIQModules().catch(error => {
        console.error('Failed to fetch IQ modules during init:', error);
      });
    } else {
      console.log('[AuthContext] Using cached IQ modules, skipping API call');
    }

    // if there is no refresh token, clear auth data but don't call logout API on auth pages
    // if there is no refresh token and no Azure auth, clear auth data
    const refreshToken = authUtils.getRefreshToken();
    if (!refreshToken && !isAzureAuthenticated) {
      // Don't call logout API if already on auth page - just clear local data
      clear();
      setIsLoadingInitialAuth(false);
      return;
    }

    const refreshedUser = await authUtils.refreshAuth();


    // if it fails to refresh, clear auth data but don't call logout API on auth pages
    if (refreshedUser) {
      //TODO: Uncomment this once the refresh token bug is solved, for now it is bringing the new user without permissions and roles
      //updateUser(refreshedUser);
    } else {
      console.log('refresh failed, clearing auth data');
      // Don't call logout API if already on auth page - just clear local data
      clear();
    }
    disableLoadingWithDelay();
  }

  // just a workaround to keep the loading icon visible for a bit longer
  const disableLoadingWithDelay = () => {
    setTimeout(() => {
      setIsLoadingInitialAuth(false);
    }, 200);
  }

  const setAccountSlug = (accountSlug: string | undefined) => {
    if (accountSlug) {
      document.cookie = `account_slug=${accountSlug}; path=/; max-age=31536000`; // 1 year
    } else {
      document.cookie = `account_slug=; path=/; max-age=0`;
    }
  }

  // Refresh IQ modules from backend to keep catalog current (includes domain, deployments, etc.)
  const refreshIQModules = async (): Promise<void> => {
    try {
      const token = authUtils.getAccessToken();
      if (!token) return;
      const resp = await fetchClient('/auth/iq-modules', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      } as any);
      if (!resp.ok) return;
      const json = await resp.json().catch(() => null);
      const payload = json?.data ?? json;
      if (payload && payload.modules) {
        updateIQModules(payload);
      }
    } catch (e) {
      console.warn('refreshIQModules failed', e);
    }
  }

  useEffect(() => {
    initAuth();
  }, []);

  const value = {
    user,
    iqModules,
    isOnAuthPage,
    isLoadingInitialAuth,
    login,
    quickLogin,
    logout,
    silentLogout,
    getAccessToken,
    refreshIQModules,
    
    // Azure SSO
    loginWithAzure,
    azureUser,
    isAzureAuthenticated,
    isBackendAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}