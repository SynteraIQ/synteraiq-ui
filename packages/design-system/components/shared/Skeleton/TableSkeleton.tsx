import * as React from "react";
import { Skeleton } from "../../shared/ui";
import { cn } from "../../../utils";

export interface TableSkeletonProps {
  /**
   * Number of rows to display
   */
  rows?: number;
  /**
   * Number of columns to display
   */
  columns?: number;
  /**
   * Show header skeleton
   */
  showHeader?: boolean;
  /**
   * Show search bar skeleton
   */
  showSearch?: boolean;
  /**
   * Show pagination skeleton
   */
  showPagination?: boolean;
  /**
   * Custom class name
   */
  className?: string;
}

/**
 * TableSkeleton - Loading skeleton for tables
 *
 * @example
 * ```tsx
 * // Basic table skeleton
 * <TableSkeleton rows={5} columns={4} />
 *
 * // With all features
 * <TableSkeleton
 *   rows={10}
 *   columns={6}
 *   showHeader
 *   showSearch
 *   showPagination
 * />
 * ```
 */
export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 5,
  columns = 4,
  showHeader = true,
  showSearch = false,
  showPagination = false,
  className,
}) => {
  return (
    <div className={cn("space-y-4", className)}>
      {/* Search bar skeleton */}
      {showSearch && (
        <div className="flex items-center justify-between">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
      )}

      {/* Table skeleton */}
      <div className="border rounded-lg overflow-hidden">
        {/* Header */}
        {showHeader && (
          <div className="border-b bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton
                  key={`header-${colIndex}`}
                  className={cn(
                    "h-4",
                    colIndex === 0 ? "w-40" : "w-24"
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {/* Rows */}
        <div className="divide-y">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <div
              key={`row-${rowIndex}`}
              className="px-4 py-3 flex items-center gap-4"
            >
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton
                  key={`cell-${rowIndex}-${colIndex}`}
                  className={cn(
                    "h-4",
                    colIndex === 0 ? "w-40" : colIndex === columns - 1 ? "w-20" : "w-28"
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Pagination skeleton */}
      {showPagination && (
        <div className="flex items-center justify-between px-2">
          <Skeleton className="h-4 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      )}
    </div>
  );
};

TableSkeleton.displayName = "TableSkeleton";
