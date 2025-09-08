'use client';

import { User } from '@/src/features/auth/model/types';
import { usePathname } from 'next/navigation';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { authStorage } from '../features/auth/utils/auth-storage';
import * as authUtils from '../features/auth/utils/auth-utils';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  quickLogin: () => Promise<boolean>;
  logout: () => Promise<void>;
  isOnAuthPage: boolean;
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

  const pathname = usePathname();

  useEffect(() => {
    setIsOnAuthPage(checkIsOnAuthPage());
  }, [pathname]);

  const checkIsOnAuthPage = () => {
    return pathname?.startsWith('/auth') || false
  }



  const login = async (email: string, password: string): Promise<boolean> => {
    const user = await authUtils.login(email, password);
    if (user) {
      setUser(user);
      return true;
    }
    return false;
  }

  const quickLogin = async (): Promise<boolean> => {
    return await login('test@example.com', 'Test@123');
  }


  const clear = () => {
    authUtils.clear();
    setUser(null);
  }

  const logout = async (): Promise<void> => {
    console.log('Logout called');
    clear();
    authUtils.logout();
    console.log('redirecting to /auth/signin');
    window.location.href = '/auth/signin';
  }

  const updateUser = async (user: User) => {
    setUser(user);
    authStorage.setCachedUser(user);
  }


  const initAuth = async () => {
    if (checkIsOnAuthPage()) {
      return;
    }
    const refreshToken = authStorage.getRefreshToken();
    const accessToken = authStorage.getAccessToken();
    const cachedUser = authStorage.getCachedUser();

    if (refreshToken && accessToken && cachedUser) {
      // sets the cached user as the current user and triggers the refresh to update the data
      setUser(cachedUser);

      refreshAuth(refreshToken);
    } else {
      logout();
    }

    updateUserState();
  }

  const refreshAuth = async (refreshToken: string) => {
    const user = await authUtils.refreshAuth(refreshToken);
    if (user) {
      updateUser(user);
    } else {
      logout();
    }
  }

  const updateUserState = async (): Promise<void> => {
    let userToReturn = user;

    if (!userToReturn) {
      const cachedUser = authStorage.getCachedUser();
      if (cachedUser) {
        userToReturn = cachedUser;
        setUser(userToReturn);
      }
    }

    setUser(userToReturn);
  }

  useEffect(() => {
    initAuth();
  }, []);

  const value = {
    user,
    isOnAuthPage,
    login,
    quickLogin,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}