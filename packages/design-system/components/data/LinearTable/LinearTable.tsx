'use client';

import React from 'react';

export interface LinearTableColumn<T> {
  key: string;
  label: string;
  render: (item: T) => React.ReactNode;
  className?: string;
  isActions?: boolean; // Special flag for action columns
  truncate?: boolean; // Enable text truncation with ellipsis
  maxWidth?: string; // CSS max-width class (e.g., "max-w-xs", "max-w-sm")
  getTooltip?: (item: T) => string | undefined; // Tooltip text on hover
}

export interface LinearTableProps<T> {
  data: T[];
  columns: LinearTableColumn<T>[];
  itemName?: string; // e.g., "departments", "workspaces"
  onRowClick?: (item: T) => void;
  selectedItem?: T | null;
  getItemId?: (item: T, index: number) => string | number;
  className?: string;
  searchFields?: (keyof T | string)[];
  searchPlaceholder?: string;
  // Inline actions
  renderRowActions?: (item: T) => React.ReactNode;
  renderRowExpanded?: (item: T) => React.ReactNode;
  // Header actions (e.g., buttons)
  headerActions?: React.ReactNode;
}


export function LinearTable<T>({
  data,
  columns,
  itemName = "items",
  onRowClick,
  selectedItem,
  getItemId = (item: any, index: number) => item.id ?? `row-${index}`,
  className = "",
  searchFields,
  searchPlaceholder,
  renderRowActions,
  renderRowExpanded,
  headerActions
}: LinearTableProps<T>) {
  void searchFields;
  void searchPlaceholder;




  return (
    <div className={`space-y-3 ${className}`}>
      {/* Header Actions */}
      {headerActions && (
        <div className="flex items-center justify-end gap-1.5">
          {headerActions}
        </div>
      )}

      {/* Table */}
      <div className="border border-border/40 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/30 border-b border-border/40 sticky top-0">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`text-left px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide ${column.className || ''} ${column.isActions ? 'w-20 text-right' : ''}`}
                >
                  {column.isActions ? '' : column.label}
                </th>
              ))}
              {renderRowActions && (
                <th className="w-16 px-3 py-2"></th>
              )}
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => {
              const itemId = getItemId(item, index);
              const selectedId = selectedItem ? getItemId(selectedItem, -1) : undefined;
              const isSelected = selectedId !== undefined && selectedId === itemId;
              const expandedContent = renderRowExpanded?.(item);

              return (
                <React.Fragment key={itemId}>
                  <tr
                    onClick={() => onRowClick?.(item)}
                    className={`border-b border-border/20 hover:bg-muted/30 transition-colors ${
                      isSelected ? 'bg-muted/50' : ''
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
                    {renderRowActions && (
                      <td className="w-16 px-3 py-2.5">
                        {renderRowActions(item)}
                      </td>
                    )}
                  </tr>
                  {expandedContent ? (
                    <tr className="border-b border-border/10 bg-muted/20">
                      <td colSpan={columns.length + (renderRowActions ? 1 : 0)} className="px-3 py-3">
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
    </div>
  );
}
