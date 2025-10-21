'use client';

import { LinearBreadcrumb } from '@/src/ui/LinearBreadcrumb/LinearBreadcrumb';

export function TopBar() {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-background/98 backdrop-blur-md border-b border-border/40 sticky top-0 z-40">
        {/* Left: Linear-style breadcrumb */}
        <div className="flex items-center min-w-0 flex-1">
          <LinearBreadcrumb />
        </div>

        {/* Right: Empty - All navigation is in left nav */}
        <div className="flex items-center">
        </div>
    </header>
  );
} 
