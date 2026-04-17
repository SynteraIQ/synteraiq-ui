'use client';

import { User /* IQModulesData */ } from '@/src/features/platform/auth/model/types';
import { usePathname } from 'next/navigation';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { authStorage } from '@/src/features/platform/auth/utils/auth-storage';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import * as authUtils from '@/src/features/platform/auth/utils/auth-utils';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  quickLogin: () => Promise<boolean>;
  logout: () => Promise<void>;
  silentLogout: () => Promise<void>;
  isOnAuthPage: boolean;
  getAccessToken: () => string | null;
  isLoadingInitialAuth: boolean;
  /** True when the user has a backend session (JWT + cached profile). */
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
  const [isOnAuthPage, setIsOnAuthPage] = useState(false);
  const [isLoadingInitialAuth, setIsLoadingInitialAuth] = useState(true);

  const isBackendAuthenticated = useMemo(
    () => Boolean(user && authUtils.getAccessToken()),
    [user]
  );

  const pathname = usePathname();

  useEffect(() => {
    setIsOnAuthPage(checkIsOnAuthPage());
  }, [pathname]);

  const checkIsOnAuthPage = () => {
    const isAuthPage = pathname?.startsWith('/auth') || false;
    console.log('Current pathname:', pathname, 'isAuthPage:', isAuthPage);
    return isAuthPage;
  }



  const login = async (email: string, password: string): Promise<boolean> => {
    const result = await authUtils.login(email, password);
    if (result && result.user) {
      setAccountSlug(result.user.account_slug);
      updateUser(result.user);

      const redirectPath = result.user.account_slug ? `/${result.user.account_slug}?landing=1` : '/';
      console.log('redirecting to', redirectPath);
      window.location.href = redirectPath;
      return true;
    }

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
    setAccountSlug(undefined);
  }

  const logout = async (): Promise<void> => {
    try {
      console.log('[AuthContext] Starting logout...');
      clear();
      await authUtils.logout();
      window.location.href = '/auth/signin';
    } catch (error) {
      console.error('[AuthContext] Logout failed:', error);
      clear();
      window.location.href = '/auth/signin';
    }
  }

  const silentLogout = async (): Promise<void> => {
    try {
      await authUtils.logout();
      setUser(null);
    } catch (error) {
      console.error('[AuthContext] Silent logout failed:', error);
      clear();
      setUser(null);
    }
  }

  const updateUser = async (user: User | null) => {
    setUser(user);
    authStorage.setCachedUser(user);
  }

  const initAuth = async () => {
    const isAuthOrExcludedPage = checkIsOnAuthPage();
    console.log('initAuth - isAuthOrExcludedPage:', isAuthOrExcludedPage, 'pathname:', pathname);

    setIsLoadingInitialAuth(false);

    const hasBackendAuth = authUtils.getAccessToken() && authUtils.getCachedUser();
    if (hasBackendAuth) {
      console.log('[AuthContext] Backend auth already present');
    }

    if (isAuthOrExcludedPage) {
      if (!hasBackendAuth) {
        clear();
      }
      return;
    }

    const cachedUser = authUtils.getCachedUser();
    if (cachedUser) {
      updateUser(cachedUser);
    }

    const refreshToken = authUtils.getRefreshToken();
    if (!refreshToken) {
      clear();
      return;
    }

    authUtils.refreshAuth().then(refreshedUser => {
      if (refreshedUser) {
        // TODO: Uncomment once refresh token flow is stable
        // updateUser(refreshedUser);
      } else {
        console.log('refresh failed, clearing auth data');
        clear();
      }
    }).catch(err => {
      console.error('[AuthContext] Token refresh failed:', err);
      clear();
    });
  }

  const setAccountSlug = (accountSlug: string | undefined) => {
    if (accountSlug) {
      document.cookie = `account_slug=${accountSlug}; path=/; max-age=31536000`;
    } else {
      document.cookie = `account_slug=; path=/; max-age=0`;
    }
  }

  useEffect(() => {
    initAuth();
  }, []);

  const value = {
    user,
    isOnAuthPage,
    isLoadingInitialAuth,
    login,
    quickLogin,
    logout,
    silentLogout,
    getAccessToken,
    isBackendAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
