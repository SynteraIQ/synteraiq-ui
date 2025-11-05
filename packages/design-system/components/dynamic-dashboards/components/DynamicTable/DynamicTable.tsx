'use client';

/**
 * DynamicTable Component
 * 
 * Schema-driven table component that wraps LinearTable.
 * Supports search and column types.
 */

import React, { useMemo } from 'react';
import { DynamicTableProps } from './DynamicTable.types';
import { LinearTable, LinearTableColumn } from '../../../data/LinearTable/LinearTable';
import { Badge } from '../../../shared/ui/Badge/Badge';

/**
 * Default renderers for common column types
 */
const defaultRenderers = {
  text: (value: any) => String(value ?? ''),
  number: (value: any) => {
    if (value == null) return '';
    return typeof value === 'number' ? value.toLocaleString() : String(value);
  },
  date: (value: any) => {
    if (!value) return '';
    const date = new Date(value);
    return isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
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
          render: (item) => col.render!(item[col.key], item),
        };
      }

      // Use default renderer based on column type
      const columnType = col.type || 'text';
      const renderer = defaultRenderers[columnType as keyof typeof defaultRenderers] || defaultRenderers.text;

      return {
        key: col.key,
        label: col.label,
        className: col.className,
        render: (item) => renderer(item[col.key]),
      };
    });
  }, [columns]);

  return (
    <div className={className}>
      <LinearTable
        data={data}
        columns={linearColumns}
        searchFields={searchFields as any}
        searchPlaceholder={searchPlaceholder}
        itemName={itemName}
      />
      {data.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          {emptyMessage}
        </div>
      )}
    </div>
  );
}

