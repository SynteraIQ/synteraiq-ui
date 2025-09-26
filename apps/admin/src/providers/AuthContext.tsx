'use client';

import { User, IQModulesData } from '@/src/features/auth/model/types';
import { usePathname } from 'next/navigation';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { authStorage } from '../features/auth/utils/auth-storage';
import * as authUtils from '../features/auth/utils/auth-utils';

interface AuthContextType {
  user: User | null;
  iqModules: IQModulesData | null;
  login: (email: string, password: string) => Promise<boolean>;
  quickLogin: () => Promise<boolean>;
  logout: () => Promise<void>;
  isOnAuthPage: boolean;
  getAccessToken: () => string | null;
  isLoadingInitialAuth: boolean;
  refreshIQModules: () => Promise<void>;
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

  const pathname = usePathname();

  useEffect(() => {
    setIsOnAuthPage(checkIsOnAuthPage());
  }, [pathname]);

  const checkIsOnAuthPage = () => {
    // Check for auth pages and standalone ask-segs page (not under a slug)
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
    clear();
    authUtils.logout();
    window.location.href = '/auth/signin';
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
    if (isAuthOrExcludedPage) {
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

    // Fetch fresh IQ modules data in the background (non-blocking)
    // This ensures we always have the latest module states
    refreshIQModules().catch(error => {
      console.error('Failed to fetch IQ modules during init:', error);
    });

    // if there is no refresh token, clear auth data but don't call logout API on auth pages
    const refreshToken = authUtils.getRefreshToken();
    if (!refreshToken) {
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

  // Refresh IQ modules using dedicated endpoint
  const refreshIQModules = async (): Promise<void> => {
    try {
      // Use dedicated IQ modules endpoint for better performance
      const response = await fetch('/api/core/workspaces/iq-modules', {
        headers: {
          'Authorization': `Bearer ${authUtils.getAccessToken()}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data) {
          updateIQModules(data);
        }
      } else {
        // Fallback to auth/me endpoint if dedicated endpoint fails
        const authMe = await authUtils.fetchAuthMe();
        if (authMe && authMe.iq_modules) {
          updateIQModules(authMe.iq_modules);
        }
      }
    } catch (error) {
      console.error('Failed to refresh IQ modules:', error);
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
    getAccessToken,
    refreshIQModules
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}