'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import {
  Shield, Key, Edit2, Trash2, Copy, PlusIcon, Info, Users
} from 'lucide-react';

import { 
  Button, Card, Badge, Alert, AlertDescription,
  IQPanelView, type IQPanelSidebarTab, linearTokens
} from '@synteraiq/design-system';

// Column type definition
interface Column<T> {
  key: string;
  label: string;
  width?: string;
  className?: string;
  render: (item: T) => React.ReactNode;
}
import {
  PERMISSIONS, CreateRoleDialog, EditRoleDialog, DeleteRoleDialog,
  type Role, type RoleFormData
} from '@synteraiq/compliance-iq';

import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PageHeader } from '@synteraiq/design-system';
import { tokens } from '@/src/ui/styles/tokens';
import { useAuth } from '@/src/providers/AuthContext';
import { useMutateCreateRole } from '@/src/features/auth/api/useMutateCreateRole';
import { useMutateUpdateRole } from '@/src/features/auth/api/useMutateUpdateRole';
import { useMutateDeleteRole } from '@/src/features/compliance/api/useMutateDeleteRole';
import { useFetchRoles } from '@/src/features/auth/api/useFetchRoles';
import { usePermissionCatalog } from '@/src/features/permissions/hooks/use-permission-catalog';
import type { DynamicPermissionGroup } from '@synteraiq/compliance-iq';
import { exportWithPermissions } from '@/src/features/compliance/hoc/export-with-permissions';

interface RolesListViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

function RolesListViewComponent({ userName, userRole, accountSlug }: RolesListViewProps) {
  const router = useRouter();
  const { hasPermissions } = usePermissions();
  const { user: currentUser } = useAuth();
  
  console.log('RolesListView - currentUser:', currentUser);
  console.log('RolesListView - currentUser.roles:', currentUser?.roles);

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  
  // Filter state (Linear-style)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [itemsToShow, setItemsToShow] = useState<number>(50);

  // Fetch roles data
  const { data: rolesResponse, isLoading, refetch } = useFetchRoles({ page: 1, page_size: 100 });
  const roles = rolesResponse?.data || [];
  
  // Client-side filtering
  const filteredRoles = useMemo(() => {
    if (!searchQuery) return roles;
    return roles.filter(r =>
      r.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [roles, searchQuery]);
  
  // Infinite scroll
  const displayedRoles = useMemo(() => {
    return filteredRoles.slice(0, itemsToShow);
  }, [filteredRoles, itemsToShow]);
  
  const hasMore = displayedRoles.length < filteredRoles.length;
  const resetScroll = () => setItemsToShow(50);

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

  const handleDeleteRole = (role: Role) => {
    setSelectedRole(role);
    setIsDeleteDialogOpen(true);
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
      setIsEditDialogOpen(false);
      setSelectedRole(null);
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
      <div className="flex items-center justify-end gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {hasPermissions(PERMISSIONS.ROLE.UPDATE) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              if (!userHasThisRole) {
                handleEditRole(role);
              }
            }}
            disabled={userHasThisRole}
            title={userHasThisRole ? "Cannot edit your own role" : "Edit"}
            className={`h-7 w-7 p-0 ${userHasThisRole ? 'opacity-30 cursor-not-allowed' : 'hover:bg-muted'}`}
          >
            <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
        )}
        {hasPermissions(PERMISSIONS.ROLE.DELETE) && !role.is_system_role && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              if (!userHasThisRole) {
                handleDeleteRole(role);
              }
            }}
            disabled={userHasThisRole}
            title={userHasThisRole ? "Cannot delete your own role" : "Delete"}
            className={`h-7 w-7 p-0 ${userHasThisRole ? 'opacity-30 cursor-not-allowed' : 'hover:bg-destructive/10 hover:text-destructive'}`}
          >
            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
        )}
      </div>
    );
  }, [hasPermissions, handleEditRole, handleDeleteRole, currentUser]);

  // Table columns
  const columns: Column<Role>[] = useMemo(() => [
    {
      key: 'name',
      label: 'Role',
      width: 'auto',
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
      width: '120px',
      render: (role: Role) => {
        if (role.is_system_role) {
          return <span className="text-xs text-muted-foreground/60 italic">System</span>;
        }
        return <span className="text-sm text-foreground/80">Custom</span>;
      }
    },
    {
      key: 'permissions',
      label: 'Permissions',
      width: '140px',
      render: (role: Role) => (
        <div className="flex items-center gap-1.5">
          <Key className="h-3.5 w-3.5 text-muted-foreground/50" />
          <span className="text-sm text-foreground/80">{role.permissions?.length || 0}</span>
        </div>
      )
    },
    {
      key: 'actions',
      label: '',
      width: '80px',
      className: 'text-right',
      render: (role: Role) => renderActions(role)
    }
  ], [renderActions]);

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
        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Role Statistics</h3>
            <div className="space-y-3">
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Total Roles</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {roles.length}
                    </div>
                  </div>
                  <Shield className="h-4 w-4 text-primary" />
                </div>
              </Card>
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">System Roles</div>
                    <div className="text-lg font-semibold text-blue-600 mt-0.5">
                      {roles.filter(r => r.is_system_role).length}
                    </div>
                  </div>
                  <Shield className="h-4 w-4 text-blue-600" />
                </div>
              </Card>
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Custom Roles</div>
                    <div className="text-lg font-semibold text-purple-600 mt-0.5">
                      {roles.filter(r => !r.is_system_role).length}
                    </div>
                  </div>
                  <Shield className="h-4 w-4 text-purple-600" />
                </div>
              </Card>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs"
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
        <PageHeader
          title="Roles & Permissions"
          actions={
            hasPermissions(PERMISSIONS.ROLE.CREATE) && (
              <Button
                onClick={handleCreateRole}
                size="sm"
                variant="default"
                className="h-8"
              >
                <PlusIcon className="h-3 w-3 mr-1" />
                Create Role
              </Button>
            )
          }
        />

        <div className={`${tokens.layout.pagePadding} py-3 ${tokens.layout.pageGap} ${tokens.layout.container}`}>
          {/* Info Card */}
          <Alert className={`${tokens.alert.info} border`}>
            <Info className="h-4 w-4" />
            <AlertDescription className={tokens.text.helperXs}>
              Define roles and assign permissions. All roles are account-wide and can be assigned to users across business units.
            </AlertDescription>
          </Alert>

          {/* Roles Table */}
          {isLoading ? (
            <Card className="p-12 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
              <p className={tokens.text.helper}>Loading roles...</p>
            </Card>
          ) : roles.length === 0 ? (
            <Card className="p-16 text-center">
              <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-40" />
              <h3 className={`${tokens.text.h2} mb-2`}>No roles yet</h3>
              <p className={`${tokens.text.helper} mb-6 max-w-md mx-auto`}>
                Create your first role to define permissions and access controls
              </p>
              {hasPermissions(PERMISSIONS.ROLE.CREATE) && (
                <Button onClick={handleCreateRole} variant="default" size="sm">
                  <PlusIcon className="h-3 w-3 mr-1" />
                  Create Role
                </Button>
              )}
            </Card>
          ) : (
            <div className="space-y-3">
              {/* Search Filter */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Info className="h-3.5 w-3.5 text-muted-foreground/60" />
                  <p className={linearTokens.text.body.small}>
                    {filteredRoles.length === roles.length 
                      ? `${roles.length} roles` 
                      : `Showing ${filteredRoles.length} of ${roles.length} roles`}
                  </p>
                </div>
                <input
                  type="text"
                  placeholder="Search roles..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); resetScroll(); }}
                  className="h-8 px-3 text-xs rounded-md border border-border/40 bg-background hover:bg-muted/50 transition-colors w-64"
                />
              </div>
              
              {/* Table */}
              <div className="border border-border/40 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted/30 border-b border-border/40">
                    <tr>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Role</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '120px'}}>Type</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '140px'}}>Permissions</th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wide" style={{width: '80px'}}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedRoles.map((role) => (
                      <tr 
                        key={role.id}
                        onClick={() => setSelectedRole(role)}
                        className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                          selectedRole?.id === role.id ? 'bg-muted/50' : ''
                        }`}
                      >
                        <td className="px-4 py-3">{columns[0]?.render?.(role)}</td>
                        <td className="px-4 py-3">{columns[1]?.render?.(role)}</td>
                        <td className="px-4 py-3">{columns[2]?.render?.(role)}</td>
                        <td className="px-4 py-3 text-right">{columns[3]?.render?.(role)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Load More */}
              {hasMore && (
                <div className="flex justify-center py-4">
                  <Button variant="outline" onClick={() => setItemsToShow(prev => prev + 50)} className="h-9 text-sm">
                    Load more ({filteredRoles.length - displayedRoles.length} remaining)
                  </Button>
                </div>
              )}
              
              <div className="flex justify-center">
                <span className={linearTokens.text.body.small}>
                  Showing {displayedRoles.length} of {filteredRoles.length} roles
                </span>
              </div>
            </div>
          )}

          {/* Access Notice for non-admins */}
          {!hasPermissions(PERMISSIONS.ROLE.CREATE) && (
            <Card className="p-4 bg-muted/30 border-muted">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div>
                  <p className={`${tokens.text.labelSm} mb-1`}>Limited Access</p>
                  <p className={tokens.text.helperXs}>
                    You can view roles and permissions but cannot create or modify them.
                    Contact an admin to request role changes.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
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
        onOpenChange={setIsEditDialogOpen}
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
    </>
  );
}

export const RolesListView = exportWithPermissions(
  RolesListViewComponent,
  [PERMISSIONS.ROLE.READ]
);

