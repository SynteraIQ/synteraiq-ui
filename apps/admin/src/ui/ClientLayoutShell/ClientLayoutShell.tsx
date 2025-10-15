"use client";

import { useAuth } from '@/src/providers/AuthContext';
import { usePathname } from 'next/navigation';
import { OrgAssistantProvider } from "../../providers/OrgAssistantContext";
import { TopBar } from './TopBar';

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const { user, isOnAuthPage, isLoadingInitialAuth } = useAuth();
  const pathname = usePathname();

  // Check if we're on an ask-segs page under a slug
  const isAskSegsPage = pathname?.includes('/knowledge/ask-segs');

  // For auth pages and ask-segs pages, don't show sidebar
  if (isOnAuthPage || isAskSegsPage) {
    return (
      <OrgAssistantProvider>
        {children}
      </OrgAssistantProvider>
    );
  }

  // loading icon
  if (isLoadingInitialAuth) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // For all other pages, show layout without sidebar
  return (
    <OrgAssistantProvider>
      <div className="flex h-screen bg-background">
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