'use client';

import { NotificationBell } from '@/src/shared/components/Notifications';
import { LinearBreadcrumb } from '@/src/shared/ui/LinearBreadcrumb/LinearBreadcrumb';
import { WorkspaceSwitcher } from '@/src/shared/ui/WorkspaceSwitcher/WorkspaceSwitcher';
import { Sparkles } from 'lucide-react';

export function TopBar() {
  return (
    <header className="bg-background/98 backdrop-blur-md border-b border-border/40 sticky top-0 z-40">
      {/* Main header bar - Branding + Account + Actions */}
      <div className="flex items-center pl-2 pr-6 py-2.5 border-b border-border/20">
        {/* SynteraIQ Branding - Subtle */}
        <div className="flex items-center gap-1.5 mr-3">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Sparkles className="h-3 w-3 text-white" />
          </div>
          <span className="text-xs font-semibold text-muted-foreground">SynteraIQ</span>
        </div>

        {/* Account/Workspace Switcher - Prominent */}
        <div className="ml-2">
          <WorkspaceSwitcher />
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right: Notifications */}
        <div className="flex items-center gap-2">
          <NotificationBell />
        </div>
      </div>

      {/* Secondary bar - Breadcrumb Navigation */}
      <div className="px-4 py-2">
        <LinearBreadcrumb />
      </div>
    </header>
  );
} 
