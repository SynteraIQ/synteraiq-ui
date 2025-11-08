'use client';

import React, { useState, useMemo } from 'react';
import { Input, Button } from '@synteraiq/design-system';
import { Search, Info } from 'lucide-react';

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
  searchFields?: (keyof T)[];
  searchPlaceholder?: string;
  itemName?: string; // e.g., "departments", "workspaces"
  onRowClick?: (item: T) => void;
  selectedItem?: T | null;
  getItemId?: (item: T) => string | number;
  className?: string;
  // Inline actions
  renderRowActions?: (item: T) => React.ReactNode;
  // Header actions (e.g., buttons)
  headerActions?: React.ReactNode;
}

export function LinearTable<T>({
  data,
  columns,
  searchFields = [],
  searchPlaceholder = "Search...",
  itemName = "items",
  onRowClick,
  selectedItem,
  getItemId = (item: any) => item.id,
  className = "",
  renderRowActions,
  headerActions
}: LinearTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter data based on search query
  const filteredData = useMemo(() => {
    if (!searchQuery || searchFields.length === 0) return data;
    
    return data.filter(item =>
      searchFields.some(field => {
        const value = item[field];
        if (typeof value === 'string') {
          return value.toLowerCase().includes(searchQuery.toLowerCase());
        }
        return false;
      })
    );
  }, [data, searchQuery, searchFields]);



  return (
    <div className={`space-y-3 ${className}`}>
      {/* Linear-style Search Bar with Header Actions */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
          <Input
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-7 w-64 pl-8 pr-3 text-xs border-0 bg-muted/30 focus:bg-background focus:ring-1 focus:ring-border/40 rounded-md"
          />
        </div>
        {headerActions && (
          <div className="flex items-center gap-1.5">
            {headerActions}
          </div>
        )}
      </div>
      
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
            {filteredData.map((item) => {
              const itemId = getItemId(item);
              const isSelected = selectedItem && getItemId(selectedItem) === itemId;

              return (
                <tr
                  key={itemId}
                  onClick={() => onRowClick?.(item)}
                  className={`border-b border-border/20 hover:bg-muted/30 transition-colors ${
                    isSelected ? 'bg-muted/50' : ''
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
