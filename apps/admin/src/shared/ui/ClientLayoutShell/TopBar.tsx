'use client';

import { NotificationBell } from '@/src/shared/components/Notifications';
import { WorkspaceSwitcher } from '@/src/shared/ui/WorkspaceSwitcher/WorkspaceSwitcher';
import { Sparkles } from 'lucide-react';

export function TopBar() {
  return (
    <header className="bg-background/98 backdrop-blur-md border-b border-border/40 sticky top-0 z-40">
      {/* Compact single-row header - Account + Branding (center) + Actions */}
      <div className="flex items-center pl-2 pr-6 py-2 gap-3">
        {/* Left: Account/Workspace Switcher */}
        <WorkspaceSwitcher />

        {/* Center: SynteraIQ Branding */}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="h-2.5 w-2.5 text-white" />
            </div>
            <span className="text-xs font-semibold text-muted-foreground">SynteraIQ</span>
          </div>
        </div>

        {/* Right: Notifications */}
        <div className="flex items-center gap-2">
          <NotificationBell />
        </div>
      </div>
    </header>
  );
} 
