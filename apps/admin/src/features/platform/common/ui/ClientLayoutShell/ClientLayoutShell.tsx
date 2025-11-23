"use client";

import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { usePathname } from 'next/navigation';
import { OrgAssistantProvider } from "@/src/features/platform/common/providers/OrgAssistantContext";
import { NotificationProvider } from "@/src/features/platform/notifications/providers/NotificationContext";
import { TopBar } from './TopBar';

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const { isOnAuthPage, getAccessToken } = useAuth();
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




  // For all other pages, show layout without sidebar
  return (
    <OrgAssistantProvider>
      <NotificationProvider token={getAccessToken()}>
        <div className="flex h-screen bg-gray-50">
          <div className="flex-1 flex flex-col overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-auto">
              {children}
            </main>
          </div>
        </div>
      </NotificationProvider>
    </OrgAssistantProvider>
  );
} 