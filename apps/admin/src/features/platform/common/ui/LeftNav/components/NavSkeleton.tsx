'use client';

import { Skeleton } from '@synteraiq/design-system';

/**
 * Loading skeleton for navigation items
 * Shows while playbooks/workspaces are being fetched
 */
export function NavSkeleton() {
  return (
    <div className="flex flex-col gap-1 pr-2">
      {/* Section header skeleton */}
      <div className="px-2 pb-1">
        <Skeleton className="h-3 w-16" />
      </div>

      {/* Nav item skeletons */}
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex items-center gap-2 px-2 py-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-3 flex-1" />
        </div>
      ))}

      {/* Separator */}
      <div className="my-2 border-t border-border/60" />

      {/* Another section */}
      <div className="px-2 pb-1">
        <Skeleton className="h-3 w-20" />
      </div>

      {/* More item skeletons */}
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex items-center gap-2 px-2 py-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-3 flex-1" />
        </div>
      ))}
    </div>
  );
}

