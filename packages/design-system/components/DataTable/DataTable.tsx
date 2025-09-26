'use client';

import { Pagination, Skeleton } from '../../index';
import { cn } from "../../utils";
import { ReactNode, JSX } from 'react';

export interface Column<T> {
  key: string;
  label: string;
  className?: string;
  hideOnMobile?: boolean;
  render?: (item: T) => ReactNode;
  width?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  selectedItem?: T | null;
  onSelectItem?: (item: T) => void;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  emptyMessage?: string;
  className?: string;
  getItemId: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  dataAttribute?: string;
  actions?: {
    render: (item: T) => ReactNode;
    className?: string;
    width?: string;
  };
  isLoading?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  selectedItem,
  onSelectItem,
  emptyMessage = "No data found",
  className,
  getItemId,
  onRowClick,
  actions,
  currentPage,
  totalPages,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  isLoading = false
}: DataTableProps<T>): JSX.Element {
  // Show loading skeletons
  if (isLoading) {
    return (
      <div className={cn("bg-card rounded-lg shadow-sm border border-border", className)}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] sm:min-w-[800px]">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={cn(
                      "px-2 sm:px-3 py-2 text-left text-xs font-medium text-muted-foreground",
                      column.className,
                      column.hideOnMobile && "hidden sm:table-cell"
                    )}
                    style={column.width ? { width: column.width } : undefined}
                  >
                    {column.label}
                  </th>
                ))}
                {actions && (
                  <th
                    className={cn(
                      "px-2 sm:px-3 py-2 text-center text-xs font-medium text-muted-foreground",
                      actions.className
                    )}
                    style={actions.width ? { width: actions.width } : undefined}
                  >
                    <span className="hidden sm:inline">Actions</span>
                    <span className="sm:hidden">•••</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {/* Show 5 skeleton rows */}
              {[...Array(5)].map((_, index) => (
                <tr key={`skeleton-${index}`} className="hover:bg-muted/50">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        "px-2 sm:px-3 py-2",
                        column.className,
                        column.hideOnMobile && "hidden sm:table-cell"
                      )}
                    >
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        {index % 2 === 0 && <Skeleton className="h-3 w-1/2" />}
                      </div>
                    </td>
                  ))}
                  {actions && (
                    <td className={cn("px-2 sm:px-3 py-2 text-center", actions.className)}>
                      <div className="flex justify-center gap-2">
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-20" />
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {currentPage && totalPages && pageSize && totalCount && onPageChange && onPageSizeChange && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        )}
      </div>
    );
  }

  // Show empty state when no data and not loading
  if (data.length === 0) {
    return (
      <div className="px-4 sm:px-6 py-12 text-center bg-card rounded-lg border border-border">
        <p className="text-muted-foreground text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("bg-card rounded-lg shadow-sm border border-border", className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] sm:min-w-[800px]">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    "px-2 sm:px-3 py-2 text-left text-xs font-medium text-muted-foreground",
                    column.className,
                    column.hideOnMobile && "hidden sm:table-cell"
                  )}
                  style={column.width ? { width: column.width } : undefined}
                >
                  {column.label}
                </th>
              ))}
              {actions && (
                <th
                  className={cn(
                    "px-2 sm:px-3 py-2 text-center text-xs font-medium text-muted-foreground",
                    actions.className
                  )}
                  style={actions.width ? { width: actions.width } : undefined}
                >
                  <span className="hidden sm:inline">Actions</span>
                  <span className="sm:hidden">•••</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((item, index) => {
              const itemId = getItemId(item);
              const isSelected = selectedItem && getItemId(selectedItem) === itemId;

              // Debug: Check for duplicate or invalid keys
              if (process.env.NODE_ENV === 'development') {
                if (!itemId) {
                  console.warn(`DataTable: Item at index ${index} has no ID:`, item);
                }
              }

              return (
                <tr
                  key={itemId || `row-${index}`}
                  className={cn(
                    "hover:bg-muted/50 cursor-pointer transition-colors",
                    isSelected && "bg-primary/10"
                  )}
                  style={isSelected ? { borderLeft: '4px solid hsl(var(--primary))' } : undefined}
                  onClick={() => {
                    if (onRowClick) {
                      onRowClick(item);
                    } else if (onSelectItem) {
                      onSelectItem(item);
                    }
                  }}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        "px-2 sm:px-3 py-2",
                        column.className,
                        "max-w-[20vw] md:max-w-none align-center",
                        column.hideOnMobile && "hidden sm:table-cell"
                      )}
                    >
                      <span className="text-foreground text-xs sm:text-sm">
                        {column.render ? column.render(item) : ''}
                      </span>
                    </td>
                  ))}
                  {actions && (
                    <td className={cn("px-2 sm:px-3 py-2 text-center", actions.className)}>
                      <div onClick={(e) => e.stopPropagation()}>
                        {actions.render(item)}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {currentPage && totalPages && pageSize && totalCount && onPageChange && onPageSizeChange && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}

    </div>
  );
}