"use client";

import { useAuth } from '@/src/shared/providers/AuthContext';
import { usePathname } from 'next/navigation';
import { OrgAssistantProvider } from "../../providers/OrgAssistantContext";
import { NotificationProvider } from "@/src/contexts/NotificationContext";
import { TopBar } from './TopBar';
import { DynamicRegistryProvider } from '@/src/features/shared/dynamic-dashboards/providers/DynamicRegistryProvider';
import { fetchClient } from '@/src/shared/utils/api-client';
import { useCallback } from 'react';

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
              <DynamicRegistryProvider>
                {children}
              </DynamicRegistryProvider>
            </main>
          </div>
        </div>
      </NotificationProvider>
    </OrgAssistantProvider>
  );
} 