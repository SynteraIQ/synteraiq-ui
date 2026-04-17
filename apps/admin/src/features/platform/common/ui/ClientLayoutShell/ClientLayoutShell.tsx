"use client";

import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { OrgAssistantProvider } from "@/src/features/platform/common/providers/OrgAssistantContext";
import { TopBar } from './TopBar';

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const { isOnAuthPage } = useAuth();

  // For auth pages, don't show sidebar
  if (isOnAuthPage) {
    return (
      <OrgAssistantProvider>
        {children}
      </OrgAssistantProvider>
    );
  }




  // For all other pages, show layout without sidebar
  const shell = (
    <div className="flex h-screen bg-gray-50">
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );

  return (
    <OrgAssistantProvider>
      {shell}
    </OrgAssistantProvider>
  );
} 