/**
 * BusinessRolesTabView Component
 *
 * Unwrapped version of BusinessRolesIQView for use in unified Roles page tabs
 */

'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LinearTable, type LinearTableColumn, Button, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, AddButton, ChatButton } from '@synteraiq/design-system';
import { Edit, Trash2, MoreVertical, Users, UserCheck } from 'lucide-react';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';
import { CreateBusinessRoleDialog } from '@/src/features/platform/business-roles/ui/CreateBusinessRoleDialog/CreateBusinessRoleDialog';
import { EditBusinessRoleDialog } from '@/src/features/platform/business-roles/ui/EditBusinessRoleDialog/EditBusinessRoleDialog';
import { AssignUsersDialog } from '@/src/features/platform/business-roles/ui/AssignUsersDialog/AssignUsersDialog';
import type { BusinessRole } from '@/src/features/platform/business-roles/model/types';

export const BusinessRolesTabView = () => {
  console.log('[BusinessRolesTabView] Component mounting');

  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState<BusinessRole | null>(null);
  const [roleToAssignUsers, setRoleToAssignUsers] = useState<BusinessRole | null>(null);

  // Fetch business roles
  const { data: businessRolesResponse, isLoading, error } = useFetchBusinessRoles({ page_size: 100 });
  const businessRoles = businessRolesResponse?.items || [];

  console.log('[BusinessRolesTabView] State:', {
    businessRolesCount: businessRoles.length,
    isLoading,
    hasError: !!error
  });

  // Define columns
  const columns: LinearTableColumn<BusinessRole>[] = [
    {
      key: 'name',
      label: 'Role',
      render: (role: BusinessRole) => (
        <div className="flex items-center gap-2.5">
          <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-teal-50">
            <UserCheck className="h-3 w-3 text-teal-600" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{role.name}</p>
            <p className="text-xs text-muted-foreground/70 font-mono truncate">{role.code}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'scope',
      label: 'Scope',
      render: (role: BusinessRole) => (
        <Badge variant="outline" className="text-xs capitalize">
          {role.scope}
        </Badge>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (role: BusinessRole) => (
        <span className="text-sm text-foreground/80 capitalize">
          {role.category || '—'}
        </span>
      ),
    },
    {
      key: 'playbook',
      label: 'Playbook',
      render: (role: BusinessRole) => (
        role.playbook ? (
          <Badge variant="outline" className="text-xs">
            {role.playbook.name}
          </Badge>
        ) : (
          <span className="text-xs text-muted-foreground italic">Global</span>
        )
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (role: BusinessRole) => (
        <span className="text-sm text-muted-foreground truncate max-w-xs block">
          {role.description || '—'}
        </span>
      ),
    },
  ];

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-muted-foreground">Loading business roles...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-sm text-destructive">Failed to load business roles</div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Unified Toolbar: Actions - On the right */}
        <div className="flex items-center justify-end gap-2 mb-4">
          <AddButton onClick={() => setIsCreateDialogOpen(true)}>
            New Role
          </AddButton>
          <ChatButton size="sm" className="h-8 text-xs" />
        </div>

        {/* Header */}
        <div className="mb-4">
          <h2 className="text-base font-semibold">Business Roles</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage organizational roles for approval workflows
          </p>
        </div>

        {/* Table */}
        <LinearTable
          data={businessRoles}
          columns={columns}
          searchFields={['code', 'name', 'description', 'category']}
          renderRowActions={(role: BusinessRole) => (
            <div className="flex items-center gap-1">
              {/* Prominent: Users */}
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setRoleToAssignUsers(role);
                }}
                className="h-7 px-2.5 text-xs font-medium text-teal-600 hover:bg-teal-50 hover:text-teal-700"
                title="Assign Users"
              >
                <div className="relative mr-1.5">
                  <Users className="h-3.5 w-3.5" />
                </div>
                Users
              </Button>

              {/* Secondary: Edit/Delete */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 hover:bg-muted"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      setRoleToEdit(role);
                    }}
                    className="text-xs cursor-pointer"
                  >
                    <Edit className="h-3 w-3 mr-2" />
                    Edit Details
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log('Delete:', role.code);
                    }}
                    className="text-xs cursor-pointer text-destructive focus:text-destructive"
                  >
                    <Trash2 className="h-3 w-3 mr-2" />
                    Delete Role
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        />
      </div>

      {/* Dialogs */}
      <CreateBusinessRoleDialog
        open={isCreateDialogOpen}
        onOpenChange={(open) => setIsCreateDialogOpen(open)}
      />

      {roleToEdit && (
        <EditBusinessRoleDialog
          open={!!roleToEdit}
          onOpenChange={(open) => !open && setRoleToEdit(null)}
          role={roleToEdit}
        />
      )}

      <AssignUsersDialog
        role={roleToAssignUsers}
        open={!!roleToAssignUsers}
        onOpenChange={(open) => !open && setRoleToAssignUsers(null)}
      />
    </>
  );
};
