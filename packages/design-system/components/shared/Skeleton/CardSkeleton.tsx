import * as React from "react";
import { Skeleton } from "../../shared/ui";
import { cn } from "../../../utils";

export interface CardSkeletonProps {
  /**
   * Card variant type
   */
  variant?: "default" | "metric" | "stat" | "workflow";
  /**
   * Show header with icon placeholder
   */
  showHeader?: boolean;
  /**
   * Show footer with action buttons
   */
  showFooter?: boolean;
  /**
   * Number of content lines
   */
  lines?: number;
  /**
   * Custom class name
   */
  className?: string;
}

/**
 * CardSkeleton - Loading skeleton for cards
 *
 * @example
 * ```tsx
 * // Basic card skeleton
 * <CardSkeleton />
 *
 * // Metric card skeleton
 * <CardSkeleton variant="metric" />
 *
 * // Workflow card skeleton
 * <CardSkeleton variant="workflow" showHeader showFooter />
 * ```
 */
export const CardSkeleton: React.FC<CardSkeletonProps> = ({
  variant = "default",
  showHeader = true,
  showFooter = false,
  lines = 2,
  className,
}) => {
  if (variant === "metric") {
    return (
      <div className={cn("border rounded-lg p-4 space-y-3", className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-5 rounded-full" />
        </div>
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-16" />
      </div>
    );
  }

  if (variant === "stat") {
    return (
      <div className={cn("border rounded-lg p-4 space-y-2", className)}>
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-7 w-28" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded-full" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    );
  }

  if (variant === "workflow") {
    return (
      <div className={cn("border rounded-lg overflow-hidden", className)}>
        {showHeader && (
          <div className="border-b bg-muted/30 px-4 py-3 flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        )}
        <div className="p-4 space-y-3">
          {Array.from({ length: lines }).map((_, i) => (
            <Skeleton key={i} className={cn("h-4", i === 0 ? "w-3/4" : "w-1/2")} />
          ))}
        </div>
        {showFooter && (
          <div className="border-t px-4 py-3 flex items-center justify-end gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-24" />
          </div>
        )}
      </div>
    );
  }

  // Default card
  return (
    <div className={cn("border rounded-lg p-4 space-y-3", className)}>
      {showHeader && (
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      )}
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton
            key={i}
            className={cn(
              "h-4",
              i === 0 ? "w-full" : i === lines - 1 ? "w-1/2" : "w-3/4"
            )}
          />
        ))}
      </div>
      {showFooter && (
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-16" />
        </div>
      )}
    </div>
  );
};

CardSkeleton.displayName = "CardSkeleton";
