/**
 * BusinessRolesIQView Component
 * 
 * Linear-style list view for business roles (HOD, CFO, SPG, etc.)
 */

'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LinearTable, type LinearTableColumn, Button, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, IQPanelView, type IQPanelSidebarTab, Card, AddButton, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@synteraiq/design-system';
import { Plus, UserCheck, Edit, Trash2, MoreVertical, Users, Shield, Key, Info, AlertTriangle } from 'lucide-react';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';
import { useDeleteBusinessRole } from '@/src/features/platform/business-roles/api/useDeleteBusinessRole';
import { CreateBusinessRoleDialog } from '@/src/features/platform/business-roles/ui/CreateBusinessRoleDialog/CreateBusinessRoleDialog';
import { EditBusinessRoleDialog } from '@/src/features/platform/business-roles/ui/EditBusinessRoleDialog/EditBusinessRoleDialog';
import { AssignUsersDialog } from '@/src/features/platform/business-roles/ui/AssignUsersDialog/AssignUsersDialog';
import type { BusinessRole } from '@/src/features/platform/business-roles/model/types';
import { useDialogState, useDialogToggle } from '@/src/features/platform/common/hooks/useDialogState';
import { toast } from 'sonner';
import { exportWithPermissions } from '@/src/features/platform/compliance/hoc/export-with-permissions';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';

export const BusinessRolesIQViewComponent = () => {
  // Permission checks
  const { hasPermissions } = usePermissions();
  const canCreate = hasPermissions('core.business_role.create');
  const canUpdate = hasPermissions('core.business_role.update');
  const canDelete = hasPermissions('core.business_role.delete');

  // Pagination and search state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog state management with auto-cleanup
  const createDialog = useDialogToggle();
  const editDialog = useDialogState<BusinessRole>();
  const assignDialog = useDialogState<BusinessRole>();
  const deleteDialog = useDialogState<BusinessRole>();

  // Fetch business roles with pagination and search
  const { data: rolesResponse, isLoading, error, refetch } = useFetchBusinessRoles({
    page: currentPage,
    page_size: pageSize,
    search: searchQuery || undefined
  });
  const businessRoles = rolesResponse?.items || [];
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

  // Delete mutation
  const deleteMutation = useDeleteBusinessRole();

  // Handle create role
  const handleCreateRole = useCallback(() => {
    createDialog.handleOpen();
  }, [createDialog]);

  // Handle delete confirm
  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteDialog.selectedItem) return;

    try {
      await deleteMutation.mutateAsync(deleteDialog.selectedItem.id);
      toast.success('Business role deleted successfully');
      deleteDialog.handleClose();
      refetch();
    } catch (error: any) {
      console.error('Failed to delete business role:', error);
      toast.error(error.message || 'Failed to delete business role');
    }
  }, [deleteDialog, deleteMutation, refetch]);

  // Quick actions for chat
  const quickActions = useMemo(() => {
    const actions = [];

    // Create role action (only if user has permission)
    if (canCreate) {
      actions.push({
        id: 'create-role',
        label: 'Create Role',
        description: 'Define a new business role (HOD, CFO, SPG, etc.)',
        onClick: handleCreateRole
      });
    }
    
    // Add helpful AI-powered quick actions
    actions.push(
      {
        id: 'explain-business-roles',
        label: 'Explain Business Roles',
        description: 'Learn about different business role types and their purposes',
        onClick: () => {} // Will be handled by chat
      },
      {
        id: 'role-mapping-best-practices',
        label: 'Role Mapping Best Practices',
        description: 'Get recommendations for mapping users to business roles',
        onClick: () => {} // Will be handled by chat
      },
      {
        id: 'approval-workflow-setup',
        label: 'Approval Workflow Setup',
        description: 'Learn how to set up approval workflows with business roles',
        onClick: () => {} // Will be handled by chat
      }
    );

    return actions;
  }, [handleCreateRole, canCreate]);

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
                      {businessRoles.length}
                    </div>
                  </div>
                  <Shield className="h-4 w-4 text-primary" />
                </div>
              </Card>
              
              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Department Roles</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {businessRoles.filter(r => r.scope === 'department').length}
                    </div>
                  </div>
                  <Key className="h-4 w-4 text-blue-500" />
                </div>
              </Card>

              <Card className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Account Roles</div>
                    <div className="text-lg font-semibold text-foreground mt-0.5">
                      {businessRoles.filter(r => r.scope === 'account').length}
                    </div>
                  </div>
                  <UserCheck className="h-4 w-4 text-teal-500" />
                </div>
              </Card>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'quick-actions',
      label: 'Quick Actions',
      component: (
        <div className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h3>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                className="w-full justify-start h-auto p-3 text-left"
                onClick={action.onClick}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {action.id === 'create-role' && <Plus className="h-4 w-4 text-primary" />}
                    {action.id === 'explain-business-roles' && <Info className="h-4 w-4 text-blue-500" />}
                    {action.id === 'role-mapping-best-practices' && <Key className="h-4 w-4 text-green-500" />}
                    {action.id === 'approval-workflow-setup' && <Shield className="h-4 w-4 text-purple-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-foreground">{action.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{action.description}</div>
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>
      ),
    },
  ], [businessRoles, quickActions]);

  // Define columns (matching Roles list style)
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
      <IQPanelView
        quickActions={quickActions}
        sidebarTabs={sidebarTabs}
        isSidebarOpenByDefault={false}
      >
      <div className="space-y-4">
        {/* Header */}
        <div className="mb-4">
          <h2 className="text-base font-semibold">Business Roles</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage organizational roles for approval workflows
          </p>
        </div>

        {/* Table with built-in search and pagination */}
        <LinearTable
          data={businessRoles}
          columns={columns}
          itemName="business roles"
          // Built-in search
          searchValue={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search by name, code..."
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
          headerActions={canCreate && (
            <AddButton onClick={createDialog.handleOpen}>
              New Role
            </AddButton>
          )}
          renderRowActions={(role: BusinessRole) => (
            <div className="flex items-center gap-1">
              {/* Prominent: Users (with badge) - Same pattern as Departments/Workspaces */}
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  assignDialog.handleOpen(role);
                }}
                className="h-7 px-2.5 text-xs font-medium text-green-600 hover:bg-green-50 hover:text-green-700 dark:text-green-400 dark:hover:bg-green-950/50 dark:hover:text-green-300"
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
                  {canUpdate && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        editDialog.handleOpen(role);
                      }}
                      className="text-xs cursor-pointer"
                    >
                      <Edit className="h-3 w-3 mr-2" />
                      Edit Details
                    </DropdownMenuItem>
                  )}
                  {canUpdate && canDelete && <DropdownMenuSeparator />}
                  {canDelete && (
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteDialog.handleOpen(role);
                      }}
                      className="text-xs cursor-pointer text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-3 w-3 mr-2" />
                      Delete Role
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        />

        {/* Create Dialog */}
        <CreateBusinessRoleDialog
          open={createDialog.isOpen}
          onOpenChange={createDialog.handleDialogChange}
        />

        {/* Edit Dialog */}
        <EditBusinessRoleDialog
          open={editDialog.isOpen}
          onOpenChange={editDialog.handleDialogChange}
          role={editDialog.selectedItem}
        />

        {/* Assign Users Dialog */}
        <AssignUsersDialog
          role={assignDialog.selectedItem}
          open={assignDialog.isOpen}
          onOpenChange={assignDialog.handleDialogChange}
        />

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialog.isOpen} onOpenChange={deleteDialog.handleDialogChange}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <DialogTitle className="text-base">Delete Business Role</DialogTitle>
                  <DialogDescription className="text-sm mt-1">
                    This action cannot be undone.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete <span className="font-semibold text-foreground">"{deleteDialog.selectedItem?.name}"</span>{' '}
                <span className="font-mono text-xs">({deleteDialog.selectedItem?.code})</span>?
              </p>
              {deleteDialog.selectedItem?.user_count && deleteDialog.selectedItem.user_count > 0 && (
                <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-md">
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    <span className="font-semibold">Warning:</span> This role has {deleteDialog.selectedItem.user_count} user(s) assigned. Deleting it will remove all user assignments.
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => deleteDialog.handleClose()}
                disabled={deleteMutation.isPending}
                className="h-9 text-sm"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteConfirm}
                disabled={deleteMutation.isPending}
                className="h-9 text-sm"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Role'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      </IQPanelView>
    </>
  );
};

// No permission protection on the view itself - READ is public to all authenticated users
// Only CREATE/UPDATE/DELETE actions require permissions (checked within the component)
export const BusinessRolesIQView = BusinessRolesIQViewComponent;
