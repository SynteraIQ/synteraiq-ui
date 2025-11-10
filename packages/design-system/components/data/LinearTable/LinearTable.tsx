'use client';

import React from 'react';

export interface LinearTableColumn<T> {
  key: string;
  label: string;
  render: (item: T) => React.ReactNode;
  className?: string;
  isActions?: boolean; // Special flag for action columns
}

export interface LinearTableProps<T> {
  data: T[];
  columns: LinearTableColumn<T>[];
  itemName?: string; // e.g., "departments", "workspaces"
  onRowClick?: (item: T) => void;
  selectedItem?: T | null;
  getItemId?: (item: T, index: number) => string | number;
  className?: string;
  // Inline actions
  renderRowActions?: (item: T) => React.ReactNode;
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
  renderRowActions,
  headerActions
}: LinearTableProps<T>) {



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
              const isSelected = selectedItem && getItemId(selectedItem, index) === itemId;

              return (
                <tr
                  key={itemId}
                  onClick={() => onRowClick?.(item)}
                  className={`border-b border-border/20 hover:bg-muted/30 transition-colors ${isSelected ? 'bg-muted/50' : ''
                    } ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={`px-3 py-2.5 ${column.isActions ? 'opacity-0 group-hover:opacity-100 transition-opacity text-right' : ''}`}>
                      {column.render(item)}
                    </td>
                  ))}
                  {renderRowActions && (
                    <td className="w-16 px-3 py-2.5">
                      {renderRowActions(item)}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
