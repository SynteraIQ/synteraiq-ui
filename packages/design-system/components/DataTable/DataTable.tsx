'use client';

import { Pagination } from '../../index';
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
  onPageSizeChange
}: DataTableProps<T>): JSX.Element {
  if (data.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("bg-white rounded-lg shadow-sm border", className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b border-gray-200">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    "px-6 py-4 text-left text-sm font-medium text-gray-600",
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
                    "px-6 py-4 text-center text-sm font-medium text-gray-600",
                    actions.className
                  )}
                  style={actions.width ? { width: actions.width } : undefined}
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.map((item) => {
              const itemId = getItemId(item);
              const isSelected = selectedItem && getItemId(selectedItem) === itemId;

              return (
                <tr
                  key={itemId}
                  className={cn(
                    "hover:bg-gray-50 cursor-pointer",
                    isSelected && "border-l-4 border-gray-400 bg-gray-100"
                  )}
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
                        "px-6 py-4",
                        column.className,
                        column.hideOnMobile && "hidden sm:table-cell"
                      )}
                    >
                      {column.render ? column.render(item) : (
                        <span className="text-gray-900">
                          {String((item as any)[column.key] ?? '')}
                        </span>
                      )}
                    </td>
                  ))}
                  {actions && (
                    <td className={cn("px-6 py-4 text-center", actions.className)}>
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