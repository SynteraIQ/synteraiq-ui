"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { OrgAssistantProvider } from "./context/OrgAssistantContext";
import { SidebarProvider } from "./context/SidebarContext";
import Sidebar from '../components/Sidebar';
import { TopBar } from './components/TopBar';
import { useAuth } from '../lib/auth-context';

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Check if current path is auth-related or demo
  const isAuthPage = pathname?.startsWith('/auth/') || pathname === '/logout';
  const isDemoPage = pathname === '/demo';
  const isPublicPage = isAuthPage || isDemoPage;

  useEffect(() => {
    // Skip auth check for public pages (auth pages and demo)
    if (isPublicPage) {
      return;
    }

    // Redirect to login if not authenticated
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/signin');
    }
  }, [isAuthenticated, isLoading, isPublicPage, router]);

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

  // For auth pages and demo page, don't show sidebar
  if (isPublicPage) {
    return (
      <OrgAssistantProvider>
        {children}
      </OrgAssistantProvider>
    );
  }

  // For all other pages, show sidebar with layout
  return (
    <OrgAssistantProvider>
      <SidebarProvider>
        <div className="flex h-screen bg-gray-50">
          <Sidebar user={{ 
            name: user ? `${user.first_name} ${user.last_name}` : '', 
            email: user?.email || '', 
            roles: user?.roles 
          }} />
          <div className="flex-1 flex flex-col overflow-hidden sm:ml-0">
            <TopBar />
            <main className="flex-1 overflow-auto pl-0">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </OrgAssistantProvider>
  );
} 