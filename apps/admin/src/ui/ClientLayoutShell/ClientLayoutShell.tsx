"use client";

import { useAuth } from '@/src/providers/AuthContext';
import { OrgAssistantProvider } from "../../providers/OrgAssistantContext";
import { SidebarProvider } from "../../providers/SidebarContext";
import Sidebar from '../Sidebar';
import { TopBar } from './TopBar';

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  const { user, isOnAuthPage } = useAuth();

  // For auth pages, don't show sidebar
  if (isOnAuthPage) {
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