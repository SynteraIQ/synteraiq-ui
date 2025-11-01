'use client';

import { Pagination, Skeleton } from '../../index';
import { cn } from "../../../utils";
import { ReactNode, JSX } from 'react';
import { isMobile as isMobileCheck } from '../../../utils/mobile';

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
  isMobile?: boolean;
  renderMobileCard?: (item: T, isSelected: boolean) => ReactNode;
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
  isLoading = false,
  isMobile = undefined,
  renderMobileCard
}: DataTableProps<T>): JSX.Element {
  const shouldShowMobile = isMobile === undefined ? isMobileCheck() : isMobile;
  // Show loading skeletons
  if (isLoading) {
    if (shouldShowMobile) {
      // Mobile card skeleton
      return (
        <div className={cn("space-y-4", className)}>
          <div className="grid gap-3">
            {[...Array(5)].map((_, index) => (
              <div
                key={`skeleton-card-${index}`}
                className="bg-gradient-to-br from-card to-card/80 rounded-lg shadow-md border border-border/30 p-4 space-y-3 animate-pulse"
              >
                <div className="flex justify-between items-start">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-6 w-20" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                {actions && (
                  <div className="flex gap-2 pt-2">
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                )}
              </div>
            ))}
          </div>
          {currentPage !== undefined && totalPages && pageSize && totalCount !== undefined && onPageChange && onPageSizeChange && (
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

    // Desktop table skeleton
    return (
      <div className={cn("bg-gradient-to-br from-card to-card/80 rounded-lg shadow-lg border border-border/30 backdrop-blur-sm", className)}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] sm:min-w-[800px]">
            <thead>
              <tr className="border-b border-border/30 bg-gradient-to-r from-muted/20 to-muted/30">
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
        {currentPage !== undefined && totalPages && pageSize && totalCount !== undefined && onPageChange && onPageSizeChange && (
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
      <div className="px-4 sm:px-6 py-16 text-center bg-gradient-to-br from-card to-card/80 rounded-lg border border-border/30 shadow-lg backdrop-blur-sm">
        <div className="text-6xl mb-4 opacity-30">📋</div>
        <p className="text-foreground text-lg font-semibold mb-2">{emptyMessage}</p>
        <p className="text-muted-foreground text-sm">Try adjusting your search or filters</p>
      </div>
    );
  }

  // Default card renderer
  const defaultRenderCard = (item: T, isSelected: boolean) => (
    <div className="space-y-2">
      {columns.map((column) => (
        <div key={column.key} className="flex justify-between items-start gap-2">
          <span className="text-xs text-muted-foreground min-w-[100px]">{column.label}:</span>
          <span className="text-xs text-foreground text-right flex-1">
            {column.render ? column.render(item) : ''}
          </span>
        </div>
      ))}
    </div>
  );

  // Mobile card view
  if (shouldShowMobile) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="grid gap-3">
          {data.map((item, index) => {
            const itemId = getItemId(item);
            const isSelected = !!(selectedItem && getItemId(selectedItem) === itemId);

            // Debug: Check for duplicate or invalid keys
            if (process.env.NODE_ENV === 'development') {
              if (!itemId) {
                console.warn(`DataTable: Item at index ${index} has no ID:`, item);
              }
            }

            return (
              <div
                key={itemId || `card-${index}`}
                className={cn(
                  "bg-card rounded-lg shadow-sm border border-border p-4 cursor-pointer transition-all hover:shadow-md",
                  isSelected && "ring-2 ring-primary ring-offset-2"
                )}
                onClick={() => {
                  if (onRowClick) {
                    onRowClick(item);
                  } else if (onSelectItem) {
                    onSelectItem(item);
                  }
                }}
              >
                {renderMobileCard ? renderMobileCard(item, isSelected) : defaultRenderCard(item, isSelected)}
                {actions && (
                  <div
                    className="flex gap-2 pt-3 mt-3 border-t border-border"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {actions.render(item)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {currentPage !== undefined && totalPages && pageSize && totalCount !== undefined && onPageChange && onPageSizeChange && (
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

  // Desktop table view
  return (
    <div className={cn("bg-gradient-to-br from-card to-card/80 rounded-lg shadow-lg border border-border/30 backdrop-blur-sm overflow-hidden", className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] sm:min-w-[800px]">
          <thead>
            <tr className="border-b border-border/30 bg-gradient-to-r from-muted/20 to-muted/30 backdrop-blur-sm">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    "px-2 sm:px-3 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider",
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
                    "px-2 sm:px-3 py-3 text-center text-xs font-semibold text-foreground uppercase tracking-wider",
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
              const isSelected = !!(selectedItem && getItemId(selectedItem) === itemId);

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
                    "hover:bg-gradient-to-r hover:from-primary/5 hover:to-primary/10 hover:shadow-md cursor-pointer transition-all duration-300 group",
                    isSelected && "bg-gradient-to-r from-primary/10 to-primary/5 shadow-sm"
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
                        "px-2 sm:px-3 py-3",
                        column.className,
                        "max-w-[20vw] md:max-w-none align-center",
                        column.hideOnMobile && "hidden sm:table-cell"
                      )}
                    >
                      <span className="text-foreground text-xs sm:text-sm font-medium">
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

      {currentPage !== undefined && totalPages && pageSize && totalCount !== undefined && onPageChange && onPageSizeChange && (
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