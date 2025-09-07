'use client';

import { User } from '@/src/features/auth/model/types';
import { usePathname } from 'next/navigation';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useFetchAuthMe } from '../features/auth/api/useFetchAuthMe';
import { useMutateLogin } from '../features/auth/api/useMutateLogin';
import { useMutateLogout } from '../features/auth/api/useMutateLogout';
import { useMutateRefreshToken } from '../features/auth/api/useMutateRefreshToken';
import { fromAuthMeToUser, fromLoginToUser } from '../features/auth/model/mappers';
import { authStorage } from '../features/auth/utils/auth-storage';
import { env } from '@/config/env';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  quickLogin: () => Promise<boolean>;
  logout: () => Promise<void>;
  isOnAuthPage: boolean;
  isLoadingInitialAuth: boolean;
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

  const fetchAuthMe = useFetchAuthMe();
  const mutateLogin = useMutateLogin();
  const mutateRefreshToken = useMutateRefreshToken();
  const mutateLogout = useMutateLogout();

  const pathname = usePathname();

  useEffect(() => {
    setIsOnAuthPage(checkIsOnAuthPage());
  }, [pathname]);

  const checkIsOnAuthPage = () => {
    return pathname?.startsWith('/auth') || pathname?.includes('/getting-started') || false
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoadingInitialAuth(true);
      const response = await mutateLogin.mutateAsync({ email, password });

      // if (!response || !response.access_token || !response.refresh_token) {
      if (!response || !response.access_token) {
        return false;
      }

      const mappedUser = fromLoginToUser(response);

      authStorage.setRefreshToken(response.refresh_token);
      authStorage.setAccessToken(response.access_token);

      // Set account slug in cookie for middleware redirects
      if (response.account_slug) {
        document.cookie = `account_slug=${response.account_slug}; path=/; max-age=31536000`; // 1 year
        
        // Also update localStorage with user info including correct slug
        const userInfo = {
          user_id: mappedUser.user_id,
          email: mappedUser.email,
          first_name: mappedUser.first_name,
          last_name: mappedUser.last_name,
          account_id: response.account_id,
          account_slug: response.account_slug,
          account_name: response.account_name,
        };
        localStorage.setItem('user_info', JSON.stringify(userInfo));
      }

      setUser(mappedUser);
      setIsLoadingInitialAuth(false);
      
      // Redirect to slug-based route if available
      const redirectPath = response.account_slug ? `/${response.account_slug}` : '/';
      window.location.href = redirectPath;
      return true;
    } catch (error) {
      console.error('Login error:', error);
    }

    setIsLoadingInitialAuth(false);
    return false;
  }

  const quickLogin = async (): Promise<boolean> => {
    return await login(env.TEST_EMAIL, env.TEST_PASSWORD);
  }

  const clear = () => {
    authStorage.clearAll();
    setUser(null);
    // Clear account slug cookie
    document.cookie = 'account_slug=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  }

  const logout = async (): Promise<void> => {
    console.log('Logout called');
    clear();
    try {
      // Call logout endpoint if available
      await mutateLogout.mutateAsync();
    } catch (error) {
      console.error('Logout error:', error);
    }
    console.log('redirecting to /auth/signin');
    window.location.href = '/auth/signin';
  }

  const initAuth = async () => {
    if (checkIsOnAuthPage()) {
      console.log('User is on auth page');
      return;
    }
    setIsLoadingInitialAuth(true);

    const refreshToken = authStorage.getRefreshToken();
    const accessToken = authStorage.getAccessToken();

    if (!refreshToken || !accessToken) {
      logout();
      return;
    }

    try {
      // Refresh the access token
      const newAccessToken = await mutateRefreshToken.mutateAsync({ refresh_token: refreshToken });
      console.log('New access token:', newAccessToken);
      if (!newAccessToken) {
        throw new Error('Refresh token failed');
      }
      // Set the new access token
      authStorage.setAccessToken(newAccessToken.access_token);


      // Fetch the user from the API using the new access token
      const authMeResponse = await fetchAuthMe.mutateAsync();

      console.log('Auth me response:', authMeResponse);
      if (!authMeResponse) {
        throw new Error('Auth me failed');
      }
      // Set the updatedUser
      const mappedUser = fromAuthMeToUser(authMeResponse);
      console.log('Setting user:', mappedUser);
      
      // Set account slug in cookie if available
      if (mappedUser.account_slug) {
        document.cookie = `account_slug=${mappedUser.account_slug}; path=/; max-age=31536000`; // 1 year
      }
      
      setUser(mappedUser);

      // Set loading to false first to ensure state updates complete

      // Check if user needs account setup - only redirect if they truly have no account
      // New signup flow creates account automatically, so we only redirect if account_id is missing
      if (!authMeResponse?.data?.account_id) {
        window.location.href = '/account/getting-started';
        setTimeout(() => {
          setIsLoadingInitialAuth(false);
        }, 500);
        return; // Exit early to prevent further execution
      } else {
        setIsLoadingInitialAuth(false);
      }


    } catch (error) {
      console.error('Refresh token error:', error);
      setIsLoadingInitialAuth(false);
      logout();
    }
  }

  useEffect(() => {
    initAuth();
  }, []);




  const value = {
    user,
    isOnAuthPage,
    login,
    quickLogin,
    logout,
    isLoadingInitialAuth
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}