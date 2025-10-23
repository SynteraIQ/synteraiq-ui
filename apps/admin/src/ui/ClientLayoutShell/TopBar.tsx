'use client';

import { NotificationBell } from '@/src/components/Notifications';
import { LinearBreadcrumb } from '@/src/ui/LinearBreadcrumb/LinearBreadcrumb';
import { WorkspaceSwitcher } from '@/src/ui/WorkspaceSwitcher/WorkspaceSwitcher';

export function TopBar() {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-background/98 backdrop-blur-md border-b border-border/40 sticky top-0 z-40">
      {/* Left: Workspace switcher + breadcrumb */}
      <div className="flex items-center gap-2">
        <NotificationBell />
      </div>
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <WorkspaceSwitcher />
        <div className="w-px h-4 bg-border/40" />
        <LinearBreadcrumb />
      </div>

      {/* Right: Empty - All navigation is in left nav */}
      <div className="flex items-center">
      </div>
    </header>
  );
} 
