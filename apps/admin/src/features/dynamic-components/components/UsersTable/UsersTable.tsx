'use client';

/**
 * UsersTable Component
 *
 * Displays users in a compact table for admin dashboards.
 * Shows email, name, status, department, and roles.
 */

import React, { useMemo } from 'react';
import { User, Eye } from 'lucide-react';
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
import type { UsersTableProps, UserRecord } from './UsersTable.types';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive' | 'success';

const statusVariantMap: Record<string, BadgeVariant> = {
  active: 'success',
  inactive: 'secondary',
  suspended: 'destructive',
  pending: 'outline',
};

export const UsersTable: React.FC<UsersTableProps> = ({
  data,
  className,
  status,
  onViewUser,
  rowChat,
}) => {
  const users = data ?? [];

  const columns = useMemo<LinearTableColumn<UserRecord>[]>(
    () => [
      {
        key: 'email',
        header: 'User',
        width: 250,
        render: (user) => (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
              <User className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">{user.full_name || user.email}</span>
              {user.full_name && <span className="text-xs text-muted-foreground">{user.email}</span>}
            </div>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        width: 100,
        render: (user) => {
          const userStatus = user.is_active ? 'active' : user.status || 'inactive';
          const variant = statusVariantMap[userStatus.toLowerCase()] || 'secondary';
          return (
            <Badge variant={variant} className="text-xs">
              {userStatus}
            </Badge>
          );
        },
      },
      {
        key: 'department_name',
        header: 'Department',
        width: 150,
        render: (user) => (
          <span className="text-sm text-muted-foreground">{user.department_name || '—'}</span>
        ),
      },
      {
        key: 'role_names',
        header: 'Roles',
        width: 200,
        render: (user) => {
          const roles = user.role_names || [];
          if (roles.length === 0) return <span className="text-xs text-muted-foreground">No roles</span>;
          if (roles.length === 1) return <Badge variant="outline" className="text-xs">{roles[0]}</Badge>;
          
          return (
            <div className="flex items-center gap-1">
              <Badge variant="outline" className="text-xs">{roles[0]}</Badge>
              {roles.length > 1 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge variant="secondary" className="text-xs cursor-help">
                        +{roles.length - 1}
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="space-y-1">
                        {roles.slice(1).map((role, i) => (
                          <div key={i} className="text-xs">{role}</div>
                        ))}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          );
        },
      },
      {
        key: 'created_at',
        header: 'Joined',
        width: 120,
        render: (user) => {
          if (!user.created_at) return <span className="text-xs text-muted-foreground">—</span>;
          const date = new Date(user.created_at);
          return (
            <span className="text-xs text-muted-foreground">
              {date.toLocaleDateString()}
            </span>
          );
        },
      },
      {
        key: 'actions',
        header: '',
        width: rowChat ? 100 : 60,
        align: 'right' as const,
        render: (user) => (
          <div className="flex items-center justify-end gap-2">
            {onViewUser && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onViewUser(user)}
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
                context={rowChat.getContext(user) ?? { contextType: 'user', contextId: user.id }}
                onOpen={() => rowChat.onOpen?.(user)}
                title={rowChat.title ?? `Discuss ${user.full_name || user.email}`}
              />
            )}
          </div>
        ),
      },
    ],
    [onViewUser, rowChat],
  );

  return (
    <LinearTable
      data={users}
      columns={columns}
      searchFields={['email', 'full_name', 'first_name', 'last_name', 'department_name']}
      className={className}
      emptyMessage="No users found"
      status={status}
    />
  );
};
