/**
 * BusinessRolesIQView Component
 * 
 * Linear-style list view for business roles (HOD, CFO, SPG, etc.)
 */

'use client';

import { useState, useMemo } from 'react';
import { LinearTable, type LinearTableColumn, Button, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@synteraiq/design-system';
import { Plus, UserCheck, Edit, Trash2, MoreVertical, Users } from 'lucide-react';
import { useFetchBusinessRoles } from '@/src/features/business-roles/api/useFetchBusinessRoles';
import { CreateBusinessRoleDialog } from '@/src/features/business-roles/ui/CreateBusinessRoleDialog/CreateBusinessRoleDialog';
import { EditBusinessRoleDialog } from '@/src/features/business-roles/ui/EditBusinessRoleDialog/EditBusinessRoleDialog';
import type { BusinessRole } from '@/src/features/business-roles/model/types';

export const BusinessRolesIQView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState<BusinessRole | null>(null);

  // Fetch business roles
  const { data: businessRoles = [], isLoading, error } = useFetchBusinessRoles();

  // Define columns
  const columns: LinearTableColumn<BusinessRole>[] = [
    {
      key: 'code',
      label: 'Code',
      render: (role: BusinessRole) => (
        <span className="font-mono text-sm font-semibold">{role.code}</span>
      ),
    },
    {
      key: 'name',
      label: 'Name',
      render: (role: BusinessRole) => (
        <div>
          <div className="font-medium text-sm">{role.name}</div>
          {role.description && (
            <div className="text-xs text-muted-foreground truncate max-w-md">
              {role.description}
            </div>
          )}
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
        <span className="text-sm text-muted-foreground capitalize">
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
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Business Roles</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage organizational roles for approval workflows
          </p>
        </div>
        <Button className="h-9 text-sm gap-2" onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4" />
          New Role
        </Button>
      </div>

      {/* Table */}
      <LinearTable
        data={businessRoles}
        columns={columns}
        searchFields={['code', 'name', 'description', 'category']}
        renderRowActions={(role: BusinessRole) => (
          <div className="flex items-center gap-1">
            {/* Prominent: Assign Users */}
            <Button
              variant="default"
              size="sm"
              className="h-7 text-xs gap-1.5 bg-teal-600 hover:bg-teal-700"
              onClick={(e) => {
                e.stopPropagation();
                // TODO: Open assign users dialog
                console.log('Assign users to:', role.code);
              }}
            >
              <Users className="h-3.5 w-3.5" />
              Users
            </Button>

            {/* Secondary: Edit/Delete */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 hover:bg-muted"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setRoleToEdit(role);
                  }}
                >
                  <Edit className="h-3.5 w-3.5 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    // TODO: Delete confirmation
                    console.log('Delete:', role.code);
                  }}
                  className="text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      />

      {/* Create Dialog */}
      <CreateBusinessRoleDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
      />

      {/* Edit Dialog */}
      {roleToEdit && (
        <EditBusinessRoleDialog
          isOpen={!!roleToEdit}
          onClose={() => setRoleToEdit(null)}
          role={roleToEdit}
        />
      )}
    </div>
  );
};


