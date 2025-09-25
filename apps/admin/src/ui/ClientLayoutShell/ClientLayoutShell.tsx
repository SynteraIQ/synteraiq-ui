"use client";

import { useAuth } from '@/src/providers/AuthContext';
import { OrgAssistantProvider } from "../../providers/OrgAssistantContext";
import { SidebarProvider } from '@/src/providers/SidebarContext';
import Sidebar from '../Sidebar';
import { TopBar } from './TopBar';

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const { user, isOnAuthPage, isLoadingInitialAuth } = useAuth();

  // For auth pages, don't show sidebar
  if (isOnAuthPage) {
    return (
      <OrgAssistantProvider>
        {children}
      </OrgAssistantProvider>
    );
  }

  // loading icon
  if (isLoadingInitialAuth) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // For all other pages, show layout with sidebar
  return (
    <OrgAssistantProvider>
      <SidebarProvider>
        <div className="flex h-screen bg-gray-50">
          {/* Sidebar */}
          <Sidebar user={{
            name: user?.first_name || user?.email?.split('@')[0] || 'User',
            email: user?.email || '',
            roles: user?.roles || []
          }} />

          {/* Main content area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-auto">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </OrgAssistantProvider>
  );
} 