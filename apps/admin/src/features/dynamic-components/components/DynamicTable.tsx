'use client';

/**
 * DynamicTable Component
 * 
 * Schema-driven table component that wraps LinearTable.
 * Supports search and column types.
 */

import React, { useMemo } from 'react';
import { LinearTable, Badge } from '@synteraiq/design-system';
import type { LinearTableColumn } from '@synteraiq/design-system';

/**
 * Table column type - determines how the cell value is rendered
 */
export type TableColumnType = 'text' | 'number' | 'date' | 'badge' | 'custom';

/**
 * Table column definition for schema-driven tables
 */
export interface TableColumn {
  /** Data key to access in row object */
  key: string;
  /** Display label for column header */
  label: string;
  /** Column type for rendering */
  type?: TableColumnType;
  /** Whether column is sortable */
  sortable?: boolean;
  /** Custom CSS class for column */
  className?: string;
  /** Custom render function (for 'custom' type) */
  render?: (value: any, row: Record<string, any>) => React.ReactNode;
}

/**
 * Props for DynamicTable component
 */
export interface DynamicTableProps {
  /** Column definitions */
  columns: TableColumn[];
  /** Table data rows */
  data: Record<string, any>[];
  /** Fields to search across */
  searchFields?: string[];
  /** Placeholder text for search input */
  searchPlaceholder?: string;
  /** Message shown when table is empty */
  emptyMessage?: string;
  /** Item name for display (e.g., "users", "departments") */
  itemName?: string;
  /** CSS class for table container */
  className?: string;
}

/**
 * Default renderers for common column types
 * Wrapped with text-sm to match LinearTable's compact aesthetic
 */
const defaultRenderers = {
  text: (value: any) => <span className="text-sm">{String(value ?? '')}</span>,
  number: (value: any) => {
    if (value == null) return <span className="text-sm"></span>;
    const formatted = typeof value === 'number' ? value.toLocaleString() : String(value);
    return <span className="text-sm">{formatted}</span>;
  },
  date: (value: any) => {
    if (!value) return <span className="text-sm"></span>;
    const date = new Date(value);
    const formatted = isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
    return <span className="text-sm">{formatted}</span>;
  },
  badge: (value: any) => {
    if (!value) return null;
    return <Badge variant="outline">{String(value)}</Badge>;
  },
};

/**
 * DynamicTable - Schema-driven table with LinearTable integration
 */
export function DynamicTable({
  columns,
  data,
  searchFields,
  searchPlaceholder = 'Search...',
  emptyMessage = 'No records found',
  itemName = 'items',
  className = '',
}: DynamicTableProps) {
  // Convert schema columns to LinearTable columns
  const linearColumns = useMemo<LinearTableColumn<Record<string, any>>[]>(() => {
    return columns.map((col) => {
      // Use custom render function if provided
      if (col.render) {
        return {
          key: col.key,
          label: col.label,
          className: col.className,
          render: (item: Record<string, any>) => col.render!(item[col.key], item),
        };
      }

      // Use default renderer based on column type
      const columnType = col.type || 'text';
      const renderer = defaultRenderers[columnType as keyof typeof defaultRenderers] || defaultRenderers.text;

      return {
        key: col.key,
        label: col.label,
        className: col.className,
        render: (item: Record<string, any>) => renderer(item[col.key]),
      };
    });
  }, [columns]);

  return (
    <div className={className}>
      <LinearTable
        data={data}
        columns={linearColumns}
        itemName={itemName}
        getItemId={(item, index) => item.id ?? `row-${index}`}
      />
      {data.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          {emptyMessage}
        </div>
      )}
    </div>
  );
}

export default DynamicTable;

