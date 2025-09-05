'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User } from '@/src/features/auth/model/types';
import { useMutateLogin } from '../features/auth/api/useMutateLogin';
import { useMutateLogout } from '../features/auth/api/useMutateLogout';
import { useFetchAuthMe } from '../features/auth/api/useFetchAuthMe';
import { fromAuthMeToUser, fromLoginToUser } from '../features/auth/model/mappers';
import { useMutateRefreshToken } from '../features/auth/api/useMutateRefreshToken';
import { authStorage } from '../features/auth/utils/auth-storage';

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

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setIsOnAuthPage(checkIsOnAuthPage());
  }, [pathname]);

  const checkIsOnAuthPage = () => {
    return pathname?.startsWith('/auth') || false
  }



  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await mutateLogin.mutateAsync({ email, password });

      // if (!response || !response.access_token || !response.refresh_token) {
      if (!response || !response.access_token) {
        return false;
      }

      const mappedUser = fromLoginToUser(response);

      authStorage.setRefreshToken(response.refresh_token);
      authStorage.setAccessToken(response.access_token);

      setUser(mappedUser);
      return true;
    } catch (error) {
      console.error('Login error:', error);
    }

    return false;
  }

  const quickLogin = async (): Promise<boolean> => {
    return await login('test@example.com', 'Test@123');
  }


  const clear = () => {
    authStorage.clearAll();
    setUser(null);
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

      // If the user was logged in, but the auth me doesn't return a user, then redirect to getting started page
      if (!authMeResponse) {
        window.location.href = '/getting-started';
        setIsLoadingInitialAuth(false);
        return;
      }

      // Set the updatedUser
      setUser(fromAuthMeToUser(authMeResponse));
    } catch (error) {
      console.error('Refresh token error:', error);
      logout();
    }

    setIsLoadingInitialAuth(false);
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