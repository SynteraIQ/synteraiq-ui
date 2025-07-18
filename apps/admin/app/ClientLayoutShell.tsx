"use client";

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { OrgAssistantProvider } from "./context/OrgAssistantContext";
import Sidebar from '../components/Sidebar';
import { authService, type UserInfo } from '../lib/auth-service';

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Check if current path is auth-related
  const isAuthPage = pathname?.startsWith('/auth/');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Skip auth check for auth pages
        if (isAuthPage) {
          setIsLoading(false);
          return;
        }

        // Check if user is authenticated
        if (!authService.isAuthenticated()) {
          router.push('/auth/signin');
          return;
        }

        // Get current user info
        const userInfo = await authService.getCurrentUser();
        setUser(userInfo);
      } catch (err: any) {
        console.error('Auth check error:', err);
        // Redirect to login if token is invalid
        if (err.message?.includes('No authentication token') || err.message?.includes('401')) {
          router.push('/auth/signin');
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router, isAuthPage]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // For auth pages, don't show sidebar
  if (isAuthPage) {
    return (
      <OrgAssistantProvider>
        {children}
      </OrgAssistantProvider>
    );
  }

  // For all other pages, show sidebar with layout
  return (
    <OrgAssistantProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar user={{ 
          name: user ? `${user.first_name} ${user.last_name}` : '', 
          email: user?.email || '', 
          roles: user?.roles 
        }} />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </OrgAssistantProvider>
  );
} 