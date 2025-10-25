'use client';

import { NotificationBell } from '@/src/components/Notifications';
import { LinearBreadcrumb } from '@/src/ui/LinearBreadcrumb/LinearBreadcrumb';
import { WorkspaceSwitcher } from '@/src/ui/WorkspaceSwitcher/WorkspaceSwitcher';
import { Sparkles } from 'lucide-react';

export function TopBar() {
  return (
    <header className="flex items-center pl-2 pr-6 py-3 bg-background/98 backdrop-blur-md border-b border-border/40 sticky top-0 z-40">
      {/* SynteraIQ Branding */}
      <div className="flex items-center gap-1.5 mr-1 pr-2 border-r border-border/40">
        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
          <Sparkles className="h-3 w-3 text-white" />
        </div>
        <span className="text-xs font-semibold text-foreground">SynteraIQ</span>
      </div>

      {/* Left: Workspace switcher + breadcrumb */}
      <div className="flex items-center gap-4 min-w-0 ml-1">
        <WorkspaceSwitcher />
        <div className="w-px h-4 bg-border/40" />
        <LinearBreadcrumb />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right: Notifications */}
      <div className="flex items-center gap-2">
        <NotificationBell />
      </div>
    </header>
  );
} 
