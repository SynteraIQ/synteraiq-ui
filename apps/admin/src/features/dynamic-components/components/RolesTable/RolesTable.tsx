'use client';

/**
 * RolesTable Component
 *
 * Displays roles in a compact table for admin dashboards.
 * Shows role name, scope, permission count, and user count.
 */

import React, { useMemo } from 'react';
import { Shield, Users, Key, Eye } from 'lucide-react';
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
import type { RolesTableProps, RoleRecord } from './RolesTable.types';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive' | 'success';

const scopeVariantMap: Record<string, BadgeVariant> = {
  account: 'default',
  workspace: 'secondary',
  system: 'outline',
};

export const RolesTable: React.FC<RolesTableProps> = ({
  data,
  className,
  status,
  onViewRole,
  rowChat,
}) => {
  const roles = data ?? [];

  const columns = useMemo<LinearTableColumn<RoleRecord>[]>(
    () => [
      {
        key: 'name',
        header: 'Role',
        width: 250,
        render: (role) => (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
              <Shield className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{role.name}</span>
                {role.is_system && (
                  <Badge variant="outline" className="text-xs">
                    System
                  </Badge>
                )}
              </div>
              {role.description && (
                <span className="text-xs text-muted-foreground line-clamp-1">
                  {role.description}
                </span>
              )}
            </div>
          </div>
        ),
      },
      {
        key: 'scope',
        header: 'Scope',
        width: 120,
        render: (role) => {
          const scope = role.scope || 'account';
          const variant = scopeVariantMap[scope.toLowerCase()] || 'secondary';
          return (
            <Badge variant={variant} className="text-xs capitalize">
              {scope}
            </Badge>
          );
        },
      },
      {
        key: 'permission_count',
        header: 'Permissions',
        width: 120,
        render: (role) => (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Key className="h-3.5 w-3.5" />
            <span>{role.permission_count ?? 0}</span>
          </div>
        ),
      },
      {
        key: 'user_count',
        header: 'Users',
        width: 100,
        render: (role) => (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            <span>{role.user_count ?? 0}</span>
          </div>
        ),
      },
      {
        key: 'created_at',
        header: 'Created',
        width: 120,
        render: (role) => {
          if (!role.created_at) return <span className="text-xs text-muted-foreground">—</span>;
          const date = new Date(role.created_at);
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
        render: (role) => (
          <div className="flex items-center justify-end gap-2">
            {onViewRole && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => onViewRole(role)}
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
                context={rowChat.getContext(role) ?? { contextType: 'role', contextId: role.id }}
                onOpen={() => rowChat.onOpen?.(role)}
                title={rowChat.title ?? `Discuss ${role.name} role`}
              />
            )}
          </div>
        ),
      },
    ],
    [onViewRole, rowChat],
  );

  return (
    <LinearTable
      data={roles}
      columns={columns}
      searchFields={['name', 'description']}
      className={className}
      emptyMessage="No roles found"
      status={status}
    />
  );
};

