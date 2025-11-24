'use client';

import { Package } from 'lucide-react';

/**
 * Empty state for when no playbooks are available
 */
export function NoPlaybooksMessage() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
      <div className="p-2 bg-muted rounded-full">
        <Package className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        <p className="text-xs font-medium text-foreground">No Playbooks</p>
        <p className="text-[10px] text-muted-foreground">
          No playbooks are available yet
        </p>
      </div>
    </div>
  );
}

