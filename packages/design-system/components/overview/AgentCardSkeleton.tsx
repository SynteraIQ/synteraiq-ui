import * as React from 'react';
import { cn } from "../../utils";
import { Card, CardContent, CardHeader } from "../../shadcn/card";
import { Skeleton } from "../../shadcn/skeleton";

export interface AgentCardSkeletonProps {
  className?: string;
}

export const AgentCardSkeleton = React.forwardRef<
  HTMLDivElement,
  AgentCardSkeletonProps
>(({ className }, ref) => {
  return (
    <Card
      ref={ref}
      className={cn(
        "border-t-4 border-muted py-0",
        className
      )}
    >
      <CardHeader className="pb-4 px-4 sm:px-5 lg:px-6 pt-4 sm:pt-5 lg:pt-6">
        <div className="flex items-start gap-4">
          <Skeleton className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-32" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="px-4 sm:px-5 lg:px-6 pb-4 sm:pb-5 lg:pb-6">
        <div className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4">
            {[1, 2].map((index) => (
              <div key={index} className="text-center space-y-2">
                <Skeleton className="h-6 w-12 mx-auto" />
                <Skeleton className="h-3 w-16 mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

AgentCardSkeleton.displayName = 'AgentCardSkeleton';