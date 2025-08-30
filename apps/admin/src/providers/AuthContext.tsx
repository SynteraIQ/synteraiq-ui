'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authService, type UserInfo } from '@/src/services/auth-service';

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: (user: any) => Promise<void>;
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
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (authService.isAuthenticated()) {
          const userInfo = await authService.getCurrentUser();
          setUser(userInfo);
        } else {
          // No token, but still get default user for UI
          const defaultUser = await authService.getCurrentUser();
          setUser(defaultUser);
        }
      } catch (error) {
        console.warn('Auth check failed, using default user:', error);
        // Don't clear token here - let getCurrentUser handle it
        // Get default user for graceful degradation
        const defaultUser = await authService.getCurrentUser();
        setUser(defaultUser);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      const response = await authService.login({ email, password });
      setUser(response.user);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
      // Redirect to logout page which will handle the UI
      router.push('/logout');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout fails, clear local state
      setUser(null);
      authService.clearToken();
      router.push('/logout');
    }
  };

  const refreshUser = async (user: any) => {
    try {
      if (user) {
        setUser(user);
        return
      }
      // Always try to get user (will return default if no token/error)
      const userInfo = await authService.getCurrentUser();
      setUser(userInfo);
    } catch (error) {
      console.warn('Error refreshing user, using default:', error);
      // Set default user for graceful degradation
      const defaultUser = await authService.getCurrentUser();
      setUser(defaultUser);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user && authService.isAuthenticated(),
    isLoading,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}