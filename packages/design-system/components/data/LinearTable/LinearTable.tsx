'use client';

import React from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { RowChatTrigger } from '../../iq/row-chat/RowChatTrigger';
import type { RowChatContext } from '../../iq/iq-panel/components/chat-context.types';
import { SearchBar } from '../../shared/ui/SearchBar/SearchBar';

export interface LinearTableColumn<T> {
  key: string;
  label: string;
  /** Longer description for the column header (native tooltip). */
  headerHelp?: string;
  render: (item: T) => React.ReactNode;
  className?: string;
  isActions?: boolean; // Special flag for action columns
  truncate?: boolean; // Enable text truncation with ellipsis
  maxWidth?: string; // CSS max-width class (e.g., "max-w-xs", "max-w-sm")
  getTooltip?: (item: T) => string | undefined; // Tooltip text on hover
  sortable?: boolean; // Whether this column is sortable
  sortKey?: string; // Backend sort field name (defaults to column key if not provided)
  align?: 'left' | 'right' | 'center'; // Column alignment
  width?: string; // Column width
}

export interface LinearTableProps<T> {
  data: T[];
  columns: LinearTableColumn<T>[];
  itemName?: string; // e.g., "departments", "workspaces"
  onRowClick?: (item: T) => void;
  selectedItem?: T | null;
  getItemId?: (item: T, index: number) => string | number;
  className?: string;
  // Search - controlled externally
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  // Legacy props (kept for backward compatibility)
  searchFields?: (keyof T | string)[];
  // Sorting
  sortBy?: string; // Current sort field
  sortOrder?: 'asc' | 'desc'; // Current sort order
  onSort?: (sortBy: string, sortOrder: 'asc' | 'desc') => void; // Callback when column header is clicked
  // Pagination
  pagination?: {
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalCount: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
    pageSizeOptions?: number[];
  };
  // Inline actions
  renderRowActions?: (item: T) => React.ReactNode;
  renderRowExpanded?: (item: T) => React.ReactNode;
  // Header actions (e.g., buttons)
  headerActions?: React.ReactNode;
  rowChat?: {
    getContext: (item: T) => RowChatContext | null | undefined;
    title?: string;
    onOpen?: (item: T) => void;
  };
}


export function LinearTable<T>({
  data,
  columns,
  itemName = "items",
  onRowClick,
  selectedItem,
  getItemId = (item: any, index: number) => item.id ?? `row-${index}`,
  className = "",
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  searchFields,
  sortBy,
  sortOrder = 'asc',
  onSort,
  pagination,
  renderRowActions,
  renderRowExpanded,
  headerActions,
  rowChat,
}: LinearTableProps<T>) {
  void searchFields; // Legacy prop - kept for backward compatibility

  const showSearch = searchValue !== undefined && onSearchChange !== undefined;
  const showPagination = pagination && pagination.totalPages > 0;

  const totalColumnCount = columns.length + (rowChat ? 1 : 0) + (renderRowActions ? 1 : 0);

  const handleSort = (column: LinearTableColumn<T>) => {
    if (!column.sortable || !onSort) return;
    
    const sortKey = column.sortKey || column.key;
    const isCurrentlySorted = sortBy === sortKey;
    
    if (isCurrentlySorted) {
      // Toggle sort order
      onSort(sortKey, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // New column - default to asc
      onSort(sortKey, 'asc');
    }
  };

  return (
    <div className={`space-y-0 ${className}`}>
      {/* Toolbar: Search + Header Actions */}
      {(showSearch || headerActions) && (
        <div className="flex items-center gap-3 mb-3">
          {showSearch && onSearchChange && (
            <SearchBar
              value={searchValue ?? ''}
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
            />
          )}
          {headerActions && (
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {headerActions}
            </div>
          )}
        </div>
      )}

      {/* Table - overflow-x-auto + sticky Actions (and row chat) column so they stay visible at 100% zoom */}
      <div className="border border-border/40 rounded-lg overflow-x-auto overflow-y-visible">
        <table className="w-full min-w-[640px]">
          <thead className="bg-muted/30 border-b border-border/40 sticky top-0 z-10">
            <tr>
              {columns.map((column) => {
                const sortKey = column.sortKey || column.key;
                const isSorted = column.sortable && sortBy === sortKey;
                const isAsc = sortOrder === 'asc';
                const isSortable = column.sortable && onSort;
                const alignClass = column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left';
                const justifyClass = column.align === 'right' ? 'justify-end' : column.align === 'center' ? 'justify-center' : '';

                const headerTitle = [column.headerHelp, isSortable ? `Sort by ${column.label}` : undefined]
                  .filter(Boolean)
                  .join(' — ');

                return (
                  <th
                    key={column.key}
                    className={`px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide ${alignClass} ${column.className || ''} ${column.isActions ? 'w-20 text-right' : ''} ${isSortable ? 'cursor-pointer hover:bg-muted/50 select-none group' : ''}`}
                    style={column.width ? { width: column.width } : undefined}
                    onClick={() => handleSort(column)}
                    title={headerTitle || undefined}
                  >
                    {column.isActions ? '' : (
                      <div className={`flex items-center gap-1.5 ${justifyClass}`}>
                        <span>{column.label}</span>
                        {isSortable && (
                          <span className="inline-flex items-center transition-opacity">
                            {isSorted ? (
                              // Show active sort direction
                              isAsc ? (
                                <ArrowUp className="h-3 w-3 text-foreground opacity-100" />
                              ) : (
                                <ArrowDown className="h-3 w-3 text-foreground opacity-100" />
                              )
                            ) : (
                              // Show neutral sort icon on hover
                              <ArrowUpDown className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-60 transition-opacity" />
                            )}
                          </span>
                        )}
                      </div>
                    )}
                  </th>
                );
              })}
              {rowChat && (
                <th className={`w-12 min-w-[3rem] px-3 py-2 text-right sticky bg-muted/30 z-10 border-l border-border/40 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] ${renderRowActions ? 'right-[5rem]' : 'right-0'}`}></th>
              )}
              {renderRowActions && (
                <th className="w-20 min-w-[5rem] px-3 py-2 sticky right-0 bg-muted/30 z-10 border-l border-border/40 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)]" aria-label="Actions"></th>
              )}
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => {
              const itemId = getItemId(item, index);
              const selectedId = selectedItem ? getItemId(selectedItem, -1) : undefined;
              const isSelected =
                selectedId !== undefined &&
                selectedId !== null &&
                itemId !== undefined &&
                itemId !== null &&
                String(selectedId) === String(itemId);
              const expandedContent = renderRowExpanded?.(item);

              return (
                <React.Fragment key={itemId}>
                  <tr
                    onClick={() => onRowClick?.(item)}
                    className={`group border-b border-border/20 border-l-4 transition-colors ${
                      isSelected
                        ? 'bg-primary/10 border-l-primary'
                        : 'border-l-transparent hover:bg-muted/30'
                    } ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    {columns.map((column) => {
                      const content = column.render(item);
                      const tooltip = column.getTooltip?.(item);
                      const cellClasses = `px-3 py-2.5 ${column.isActions ? 'opacity-0 group-hover:opacity-100 transition-opacity text-right' : ''}`;

                      // Apply truncation if specified
                      if (column.truncate) {
                        return (
                          <td
                            key={column.key}
                            className={cellClasses}
                            title={tooltip}
                          >
                            <div className={`min-w-0 ${column.maxWidth || 'max-w-xs'}`}>
                              <div className="truncate">
                                {content}
                              </div>
                            </div>
                          </td>
                        );
                      }

                      return (
                        <td key={column.key} className={cellClasses} title={tooltip}>
                          {content}
                        </td>
                      );
                    })}
                    {rowChat && (
                      <td className={`w-12 min-w-[3rem] px-3 py-2.5 text-right sticky bg-background z-10 border-l border-border/40 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)] ${renderRowActions ? 'right-[5rem]' : 'right-0'}`}>
                        {(() => {
                          const context = rowChat.getContext(item);
                          if (!context) {
                            return null;
                          }
                          return (
                            <RowChatTrigger
                              context={context}
                              onOpen={rowChat.onOpen ? () => rowChat.onOpen?.(item) : undefined}
                              title={rowChat.title}
                            />
                          );
                        })()}
                      </td>
                    )}
                    {renderRowActions && (
                      <td className="w-20 min-w-[5rem] px-3 py-2.5 sticky right-0 bg-background z-10 border-l border-border/40 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.06)]">
                        {renderRowActions(item)}
                      </td>
                    )}
                  </tr>
                  {expandedContent ? (
                    <tr className="border-b border-border/10 bg-muted/20">
                      <td colSpan={totalColumnCount} className="px-3 py-3">
                        {expandedContent}
                      </td>
                    </tr>
                  ) : null}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination - compact inline style */}
      {showPagination && (
        <div className="flex items-center justify-between px-2 py-2.5 mt-1 bg-muted/20 rounded-md border border-border/30">
          {/* Left side: Results count + Page size selector */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              {pagination.totalCount > 0 ? (
                <>
                  {((pagination.currentPage - 1) * pagination.pageSize) + 1}
                  –{Math.min(pagination.currentPage * pagination.pageSize, pagination.totalCount)} of {pagination.totalCount.toLocaleString()}
                </>
              ) : (
                `No ${itemName}`
              )}
            </span>
            {pagination.onPageSizeChange && (
              <select
                value={pagination.pageSize}
                onChange={(e) => pagination.onPageSizeChange?.(parseInt(e.target.value))}
                className="border border-border/50 rounded px-1.5 py-0.5 text-xs bg-background focus:outline-none focus:ring-1 focus:ring-ring"
              >
                {(pagination.pageSizeOptions || [10, 20, 50]).map((option) => (
                  <option key={option} value={option}>{option} / page</option>
                ))}
              </select>
            )}
          </div>

          {/* Right side: Page controls */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage <= 1}
                className="p-1 rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-0.5">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.currentPage >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = pagination.currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => pagination.onPageChange(pageNum)}
                      className={`min-w-[28px] h-7 px-2 text-xs rounded transition-colors ${
                        pageNum === pagination.currentPage
                          ? 'bg-primary text-primary-foreground font-medium'
                          : 'hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= pagination.totalPages}
                className="p-1 rounded hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
