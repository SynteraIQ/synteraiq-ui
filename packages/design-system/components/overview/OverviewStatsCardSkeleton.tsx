import * as React from 'react';
import { cn } from "../../utils";
import { Card } from "../../shadcn/card";
import { Skeleton } from "../../shadcn/skeleton";

export interface OverviewStatsCardSkeletonProps {
  className?: string;
}

export const OverviewStatsCardSkeleton = React.forwardRef<
  HTMLDivElement, 
  OverviewStatsCardSkeletonProps
>(({ className }, ref) => {
  return (
    <Card
      ref={ref}
      className={cn(
        "p-4 sm:p-5 lg:p-6 border-0",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-8 w-28" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <Skeleton className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg" />
      </div>
    </Card>
  );
});

OverviewStatsCardSkeleton.displayName = 'OverviewStatsCardSkeleton';