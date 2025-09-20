"use client";

import { useAuth } from '@/src/providers/AuthContext';
import { OrgAssistantProvider } from "../../providers/OrgAssistantContext";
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

  // For all other pages, show layout without sidebar
  return (
    <OrgAssistantProvider>
      <div className="flex h-screen bg-gray-50">
        <div className="flex-1 flex flex-col overflow-hidden">
          <TopBar />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </OrgAssistantProvider>
  );
} 