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
  getItemId?: (item: T, index: number) => string | number;
  className?: string;
  // Inline actions
  renderRowActions?: (item: T) => React.ReactNode;
}

export function LinearTable<T>({
  data,
  columns,
  searchFields = [],
  searchPlaceholder = "Search...",
  itemName = "items",
  onRowClick,
  selectedItem,
  getItemId = (item: any, index: number) => item.id ?? `row-${index}`,
  className = "",
  renderRowActions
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
      {/* Linear-style Search Bar */}
      <div className="flex items-center gap-3">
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
      </div>
      
      {/* Table */}
      <div className="space-y-1 group">
        <table className="w-auto min-w-full">
          <thead>
            <tr>
              {columns.map((column) => (
                <th 
                  key={column.key}
                  className={`text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide ${column.className || ''} ${column.isActions ? 'w-20 text-right' : ''}`}
                >
                  {column.isActions ? '' : column.label}
                </th>
              ))}
              {renderRowActions && (
                <th className="w-16 px-0 py-1"></th>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredData.map((item, index) => {
              const itemId = getItemId(item, index);
              const isSelected = selectedItem && getItemId(selectedItem, index) === itemId;
              
              return (
                <tr 
                  key={itemId}
                  onClick={() => onRowClick?.(item)}
                  className={`group hover:bg-muted/30 cursor-pointer transition-colors rounded-md ${
                    isSelected ? 'bg-muted/50' : ''
                  } ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={`px-0 py-2 ${column.isActions ? 'opacity-0 group-hover:opacity-100 transition-opacity text-right' : ''}`}>
                      {column.render(item)}
                    </td>
                  ))}
                  {renderRowActions && (
                    <td className="w-16 px-0 py-2">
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
