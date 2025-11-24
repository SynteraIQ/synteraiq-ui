'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import {
  Shield, Key, Edit2, Trash2, Copy, PlusIcon, Info, Users, MoreVertical
} from 'lucide-react';

import {
  Button, Card, Badge, Alert, AlertDescription,
  IQPanelView, type IQPanelSidebarTab, linearTokens,
  LinearTable, LinearTableColumn,
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
  AddButton
} from '@synteraiq/design-system';

import {
  PERMISSIONS, CreateRoleDialog, EditRoleDialog, DeleteRoleDialog,
  type Role, type RoleFormData
} from '@synteraiq/compliance-iq';

import { AssignUsersDialog } from '@/src/features/platform/auth/ui/AssignUsersDialog';

import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { tokens } from '@/src/features/platform/common/styles/tokens';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useMutateCreateRole } from '@/src/features/platform/auth/api/useMutateCreateRole';
import { useMutateUpdateRole } from '@/src/features/platform/auth/api/useMutateUpdateRole';
import { useMutateDeleteRole } from '@/src/features/platform/compliance/api/useMutateDeleteRole';
import { useFetchRoles } from '@/src/features/platform/auth/api/useFetchRoles';
import { usePermissionCatalog } from '@/src/features/platform/permissions/hooks/use-permission-catalog';
import type { DynamicPermissionGroup } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';

interface RolesListViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

function RolesListViewComponent({ userName, userRole, accountSlug }: RolesListViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { hasPermissions } = usePermissions();
  const { user: currentUser } = useAuth();
  
  console.log('RolesListView - currentUser:', currentUser);
  console.log('RolesListView - currentUser.roles:', currentUser?.roles);

  // Pagination and search state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignUsersDialogOpen, setIsAssignUsersDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);


  // Fetch roles data with pagination and search
  const { data: rolesResponse, isLoading, refetch } = useFetchRoles({
    page: currentPage,
    page_size: pageSize,
    search: searchQuery || undefined
  });
  const roles = rolesResponse?.items || [];
  const pagination = rolesResponse ? {
    total: rolesResponse.total,
    page: rolesResponse.page,
    page_size: rolesResponse.page_size,
    total_pages: rolesResponse.total_pages
  } : undefined;

  // Handle page change
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  // Handle page size change
  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when changing page size
  }, []);

  // Fetch permissions catalog
  const { sortedCategories, isLoading: isLoadingPermissions } = usePermissionCatalog();

  // Transform permissions catalog
  const dynamicPermissions: DynamicPermissionGroup[] = useMemo(() => {
    if (!sortedCategories) return [];
    return sortedCategories.map(category => ({
      group: category.group,
      group_key: category.group_key,
      description: category.description || '',
      icon: category.icon || 'shield',
      order: category.order,
      permissions: category.permissions.map(permission => ({
        id: permission.id || permission.key || '',
        name: permission.name,
        description: permission.description
      }))
    }));
  }, [sortedCategories]);

  // Mutations
  const mutateCreateRole = useMutateCreateRole();
  const mutateUpdateRole = useMutateUpdateRole();
  const mutateDeleteRole = useMutateDeleteRole();

  // Handlers
  const handleCreateRole = () => {
    setIsCreateDialogOpen(true);
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setIsEditDialogOpen(true);
  };

  // ✅ Central cleanup handler for Edit Dialog
  const handleEditDialogClose = (open: boolean) => {
    setIsEditDialogOpen(open);
    if (!open) {
      setSelectedRole(null);  // Clear stale state
    }
  };

  const handleDeleteRole = (role: Role) => {
    setSelectedRole(role);
    setIsDeleteDialogOpen(true);
  };

  const handleAssignUsers = (role: Role) => {
    setSelectedRole(role);
    setIsAssignUsersDialogOpen(true);
  };

  const handleCreateSubmit = async (formData: RoleFormData) => {
    try {
      await mutateCreateRole.mutateAsync(formData);
      toast.success('Role created successfully');
      setIsCreateDialogOpen(false);
      refetch();
    } catch (error: any) {
      console.error('Failed to create role:', error);
      toast.error('Failed to create role', {
        description: error?.message || 'An unexpected error occurred'
      });
    }
  };

  const handleEditSubmit = async (formData: RoleFormData) => {
    if (!selectedRole) return;

    try {
      await mutateUpdateRole.mutateAsync({
        roleId: selectedRole.id,
        data: {
          name: formData.name,
          description: formData.description || '',
          permissions: formData.permissions,
          is_active: formData.is_active,
          is_system_role: formData.is_system_role
        }
      });
      toast.success('Role updated successfully');
      handleEditDialogClose(false);  // Use cleanup handler
      refetch();
    } catch (error: any) {
      console.error('Failed to update role:', error);
      toast.error('Failed to update role', {
        description: error?.message || 'An unexpected error occurred'
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedRole) return;
    
    try {
      await mutateDeleteRole.mutateAsync(selectedRole.id);
      toast.success('Role deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedRole(null);
      refetch();
    } catch (error: any) {
      console.error('Failed to delete role:', error);
      toast.error('Failed to delete role', {
        description: error?.message || 'An unexpected error occurred'
      });
    }
  };

  // Actions renderer
  const renderActions = useCallback((role: Role) => {
    // Check if current user has this role assigned
    const userHasThisRole = currentUser?.roles?.some(r => r === role.slug) || false;

    return (
      <div className="flex items-center gap-1">
        {/* Primary Action: Manage Permissions - Always Visible */}
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleEditRole(role);
          }}
          disabled={userHasThisRole}
          className="h-7 px-2.5 text-xs font-medium text-purple-600 hover:bg-purple-50 hover:text-purple-700 dark:text-purple-400 dark:hover:bg-purple-950/50 dark:hover:text-purple-300"
          title={userHasThisRole ? "Cannot edit your own role's permissions" : "Manage Permissions"}
        >
          <div className="relative mr-1.5">
            <Key className="h-3.5 w-3.5" />
            {role.permissions && role.permissions.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-purple-600 text-[9px] font-bold text-white dark:bg-purple-500">
                {role.permissions.length}
              </span>
            )}
          </div>
          Permissions
        </Button>
        
        {/* Secondary Actions: Assign Users/Delete - Hidden in Menu */}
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
            {hasPermissions(PERMISSIONS.ROLE.UPDATE) && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  if (!userHasThisRole) {
                    handleEditRole(role);
                  }
                }}
                disabled={userHasThisRole}
                className="text-xs cursor-pointer"
              >
                <Edit2 className="h-3 w-3 mr-2" />
                Edit Details
              </DropdownMenuItem>
            )}
            {hasPermissions(PERMISSIONS.ROLE.DELETE) && !role.is_system_role && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!userHasThisRole) {
                      handleDeleteRole(role);
                    }
                  }}
                  disabled={userHasThisRole || role.is_system_role}
                  className="text-xs cursor-pointer text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-3 w-3 mr-2" />
                  Delete Role
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }, [hasPermissions, handleEditRole, handleDeleteRole, currentUser]);

  // Table columns for LinearTable
  const columns: LinearTableColumn<Role>[] = useMemo(() => [
    {
      key: 'name',
      label: 'Role',
      render: (role: Role) => (
        <div className="flex items-center gap-2.5">
          <div className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center bg-muted/50">
            <Shield className="h-3 w-3 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{role.name}</p>
            {role.slug && (
              <p className="text-xs text-muted-foreground/70 truncate">{role.slug}</p>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'type',
      label: 'Type',
      render: (role: Role) => {
        if (role.is_system_role) {
          return <span className="text-xs text-muted-foreground/60 italic">System</span>;
        }
        return <span className="text-sm text-foreground/80">Custom</span>;
      }
    },
    {
      key: 'users',
      label: 'Users',
      render: (role: Role) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleAssignUsers(role);
          }}
          className="h-7 px-2.5 text-xs font-medium text-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950/20"
          title="Assign Users"
        >
          <div className="relative mr-1.5">
            <Users className="h-3.5 w-3.5" />
            {role.user_count !== undefined && role.user_count > 0 && (
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-green-600 text-[9px] font-bold text-white dark:bg-green-500">
                {role.user_count}
              </span>
            )}
          </div>
          Users
        </Button>
      )
    }
  ], []);

  const quickActions = useMemo(() => {
    const actions = [];
    
    if (hasPermissions(PERMISSIONS.ROLE.CREATE)) {
      actions.push({
        id: 'create-role',
        label: 'Create Role',
        description: 'Define a new role with permissions',
        onClick: handleCreateRole
      });
    }
    
    // Add helpful AI-powered quick actions
    actions.push(
      {
        id: 'explain-permissions',
        label: 'Explain Permissions',
        description: 'Learn about different permission types',
        onClick: () => {} // Will be handled by chat
      },
      {
        id: 'role-best-practices',
        label: 'Role Best Practices',
        description: 'Get recommendations for role setup',
        onClick: () => {} // Will be handled by chat
      }
    );
    
    return actions;
  }, [hasPermissions, handleCreateRole]);

  // Sidebar tabs with stats and quick actions
  const sidebarTabs: IQPanelSidebarTab[] = useMemo(() => [
    {
      id: 'stats',
      label: 'Statistics',
      component: (
        <div className="p-3 space-y-3">
          <div>
            <h3 className="text-xs font-semibold text-foreground mb-2">Role Statistics</h3>
            <div className="space-y-2">
              <Card className="p-2.5 border-border/20 rounded-lg hover:bg-muted/20 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-muted-foreground/70">Total Roles</div>
                    <div className="text-base font-semibold text-foreground mt-0.5">
                      {roles.length}
                    </div>
                  </div>
                  <Shield className="h-3.5 w-3.5 text-primary/60" />
                </div>
              </Card>
              <Card className="p-2.5 border-border/20 rounded-lg hover:bg-blue-500/5 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-muted-foreground/70">System Roles</div>
                    <div className="text-base font-semibold text-blue-600 mt-0.5">
                      {roles.filter(r => r.is_system_role).length}
                    </div>
                  </div>
                  <Shield className="h-3.5 w-3.5 text-blue-600/60" />
                </div>
              </Card>
              <Card className="p-2.5 border-border/20 rounded-lg hover:bg-purple-500/5 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-muted-foreground/70">Custom Roles</div>
                    <div className="text-base font-semibold text-purple-600 mt-0.5">
                      {roles.filter(r => !r.is_system_role).length}
                    </div>
                  </div>
                  <Shield className="h-3.5 w-3.5 text-purple-600/60" />
                </div>
              </Card>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-foreground mb-2">Quick Actions</h3>
            <div className="space-y-1.5">
              {hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs h-8 border-border/20 rounded-lg hover:bg-muted/40"
                  onClick={handleCreateRole}
                >
                  <PlusIcon className="h-3 w-3 mr-2" />
                  Create Role
                </Button>
              )}
            </div>
          </div>
        </div>
      )
    }
  ], [roles, hasPermissions, handleCreateRole]);

  return (
    <>
      <IQPanelView
        quickActions={quickActions}
        inputPlaceholder="Ask about roles, permissions, or best practices..."
      >
          {/* Header */}
          <div className="mb-4">
            <h2 className="text-base font-semibold">Platform Roles</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Define roles and assign permissions across your organization
            </p>
          </div>

          {/* Roles Table */}
          {isLoading ? (
            <Card className="p-12 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-sm text-muted-foreground">Loading roles...</p>
            </Card>
          ) : roles.length === 0 ? (
            <Card className="p-16 text-center">
              <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-40" />
              <h3 className="text-lg font-semibold mb-2">No roles yet</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                Create your first role to define permissions and access controls
              </p>
              {hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                <AddButton onClick={handleCreateRole} size="sm">
                  Create Role
                </AddButton>
              )}
            </Card>
          ) : (
            <LinearTable
              data={roles}
              columns={columns}
              itemName="roles"
              onRowClick={setSelectedRole}
              selectedItem={selectedRole}
              getItemId={(role) => role.id}
              // Built-in search
              searchValue={searchQuery}
              onSearchChange={(value) => {
                setSearchQuery(value);
                setCurrentPage(1);
              }}
              searchPlaceholder="Search by name, description..."
              // Built-in pagination
              pagination={pagination ? {
                currentPage,
                totalPages: pagination.total_pages,
                pageSize,
                totalCount: pagination.total,
                onPageChange: handlePageChange,
                onPageSizeChange: handlePageSizeChange,
              } : undefined}
              // Action button in header
              headerActions={hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                <AddButton onClick={handleCreateRole}>
                  New Role
                </AddButton>
              )}
              renderRowActions={(role) => renderActions(role)}
            />
          )}

          {/* Access Notice for non-admins */}
          {!hasPermissions(PERMISSIONS.ROLE.CREATE) && (
            <Card className="p-4 bg-muted/30 border-muted">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium mb-1">Limited Access</p>
                  <p className="text-xs text-muted-foreground">
                    You can view roles and permissions but cannot create or modify them.
                    Contact an admin to request role changes.
                  </p>
                </div>
              </div>
            </Card>
          )}
      </IQPanelView>

      {/* Create Role Dialog */}
      <CreateRoleDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSubmit={handleCreateSubmit}
        isLoading={mutateCreateRole.isPending}
        dynamicPermissions={dynamicPermissions}
        isLoadingPermissions={isLoadingPermissions}
      />

      {/* Edit Role Dialog */}
      <EditRoleDialog
        open={isEditDialogOpen}
        onOpenChange={handleEditDialogClose}
        role={selectedRole}
        onSubmit={handleEditSubmit}
        isLoading={mutateUpdateRole.isPending}
        dynamicPermissions={dynamicPermissions}
        isLoadingPermissions={isLoadingPermissions}
      />

      {/* Delete Role Dialog */}
      <DeleteRoleDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedRole(null);
        }}
        onDelete={handleDeleteConfirm}
        roleName={selectedRole?.name || ''}
        isDeleting={mutateDeleteRole.isPending}
      />

      {/* Assign Users Dialog */}
      <AssignUsersDialog
        role={selectedRole}
        open={isAssignUsersDialogOpen}
        onOpenChange={(open) => {
          setIsAssignUsersDialogOpen(open);
          if (!open) {
            setSelectedRole(null);
            refetch(); // Refresh roles to update user counts
          }
        }}
      />
    </>
  );
}

// No permission protection on the view itself - READ is public to all authenticated users
// Action permissions (CREATE/UPDATE/DELETE) are checked within the component
export const RolesListView = RolesListViewComponent;

