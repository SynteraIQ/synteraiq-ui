'use client';

/**
 * DepartmentsTable Component
 *
 * Displays departments in a compact table for admin dashboards.
 * Shows department name, code, member count, and status.
 */

import React, { useMemo } from 'react';
import { Building2, Users, Eye } from 'lucide-react';
import {
  LinearTable,
  type LinearTableColumn,
  Badge,
  Button,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  RowChatTrigger,
} from '@synteraiq/design-system';
import type { DepartmentsTableProps, DepartmentRecord } from './DepartmentsTable.types';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive' | 'success';

export const DepartmentsTable: React.FC<DepartmentsTableProps> = ({
  data,
  className,
  status,
  onViewDepartment,
  rowChat,
}) => {
  const departments = data ?? [];

  const columns = useMemo<LinearTableColumn<DepartmentRecord>[]>(
    () => [
      {
        key: 'name',
        header: 'Department',
        width: 300,
        render: (dept) => (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{dept.name}</span>
              <span className="text-xs text-muted-foreground">{dept.code}</span>
            </div>
          </div>
        ),
      },
      {
        key: 'description',
        header: 'Description',
        width: 250,
        render: (dept) => (
          <span className="text-sm text-muted-foreground line-clamp-2">
            {dept.description || '—'}
          </span>
        ),
      },
      {
        key: 'member_count',
        header: 'Members',
        width: 100,
        render: (dept) => (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            <span>{dept.member_count ?? 0}</span>
          </div>
        ),
      },
      {
        key: 'is_active',
        header: 'Status',
        width: 100,
        render: (dept) => {
          const isActive = dept.is_active !== false;
          return (
            <Badge variant={isActive ? 'success' : 'secondary'} className="text-xs">
              {isActive ? 'Active' : 'Inactive'}
            </Badge>
          );
        },
      },
      {
        key: 'actions',
        header: '',
        width: rowChat ? 100 : 60,
        align: 'right' as const,
        render: (dept) => (
          <div className="flex items-center justify-end gap-2">
            {onViewDepartment && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onViewDepartment(dept)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>View details</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {rowChat && (
              <RowChatTrigger
                context={rowChat.getContext(dept) ?? { contextType: 'department', contextId: dept.id }}
                onOpen={() => rowChat.onOpen?.(dept)}
                title={rowChat.title ?? `Discuss ${dept.name}`}
              />
            )}
          </div>
        ),
      },
    ],
    [onViewDepartment, rowChat],
  );

  return (
    <LinearTable
      data={departments}
      columns={columns}
      searchFields={['name', 'code', 'description']}
      className={className}
      emptyMessage="No departments found"
      status={status}
    />
  );
};

