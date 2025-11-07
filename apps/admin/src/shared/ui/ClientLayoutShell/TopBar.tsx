'use client';

import { NotificationBell } from '@/src/shared/components/Notifications';
import { WorkspaceSwitcher } from '@/src/shared/ui/WorkspaceSwitcher/WorkspaceSwitcher';
import { Sparkles } from 'lucide-react';

export function TopBar() {
  return (
    <header className="bg-background/98 backdrop-blur-md border-b border-border/40 sticky top-0 z-40">
      {/* Minimal single-row header - Account + Branding (center) + Actions */}
      <div className="flex items-center pl-2 pr-3 py-1 gap-2">
        {/* Left: Account/Workspace Switcher */}
        <WorkspaceSwitcher />

        {/* Center: SynteraIQ Branding */}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="h-1.5 w-1.5 text-white" />
            </div>
            <span className="text-[10px] font-semibold text-muted-foreground">SynteraIQ</span>
          </div>
        </div>

        {/* Right: Notifications */}
        <div className="flex items-center">
          <NotificationBell />
        </div>
      </div>
    </header>
  );
} 
