/**
 * BusinessRolesIQView Component
 * 
 * Linear-style list view for business roles (HOD, CFO, SPG, etc.)
 */

'use client';

import { useState, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LinearTable, type LinearTableColumn, Button, Badge, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, IQPanelView, type IQPanelSidebarTab, Card, AddButton, AccessControlSubNav } from '@synteraiq/design-system';
import { Plus, UserCheck, Edit, Trash2, MoreVertical, Users, Shield, Key, Info } from 'lucide-react';
import { useRequiredSlug } from '@/src/shared/providers/SlugContext';
import { useFetchBusinessRoles } from '@/src/features/shared/business-roles/api/useFetchBusinessRoles';
import { CreateBusinessRoleDialog } from '@/src/features/shared/business-roles/ui/CreateBusinessRoleDialog/CreateBusinessRoleDialog';
import { EditBusinessRoleDialog } from '@/src/features/shared/business-roles/ui/EditBusinessRoleDialog/EditBusinessRoleDialog';
import { AssignUsersDialog } from '@/src/features/shared/business-roles/ui/AssignUsersDialog/AssignUsersDialog';
import type { BusinessRole } from '@/src/features/shared/business-roles/model/types';

export const BusinessRolesIQView = () => {
  const { slug } = useRequiredSlug();
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState<BusinessRole | null>(null);
  const [roleToAssignUsers, setRoleToAssignUsers] = useState<BusinessRole | null>(null);

  // Fetch business roles
  const { data: businessRoles = [], isLoading, error } = useFetchBusinessRoles();

  // Handle create role
  const handleCreateRole = useCallback(() => {
    setIsCreateDialogOpen(true);
  }, []);

  // Quick actions for chat
  const quickActions = useMemo(() => {
    const actions = [];
    
    // Create role action
    actions.push({
      id: 'create-role',
      label: 'Create Role',
      description: 'Define a new business role (HOD, CFO, SPG, etc.)',
      onClick: handleCreateRole
    });
    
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
  }, [handleCreateRole]);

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
      key: 'user_count',
      label: 'Users',
      render: (role: BusinessRole) => (
        <div className="flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm font-medium">
            {role.user_count ?? 0}
          </span>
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
      <AccessControlSubNav 
        slug={slug}
        currentPath={pathname}
        onNavigate={(href) => router.push(href)}
      />
      <IQPanelView
        quickActions={quickActions}
        sidebarTabs={sidebarTabs}
        isSidebarOpenByDefault={false}
      >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">Business Roles</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Manage organizational roles for approval workflows
            </p>
          </div>
          <AddButton onClick={() => setIsCreateDialogOpen(true)}>
            New Role
          </AddButton>
        </div>

        {/* Table */}
        <LinearTable
          data={businessRoles}
          columns={columns}
          searchFields={['code', 'name', 'description', 'category']}
          renderRowActions={(role: BusinessRole) => (
            <div className="flex items-center gap-1">
              {/* Prominent: Users (with badge) - Same pattern as Roles page */}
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
                      // TODO: Delete confirmation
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

        {/* Assign Users Dialog */}
        <AssignUsersDialog
          role={roleToAssignUsers}
          isOpen={!!roleToAssignUsers}
          onClose={() => setRoleToAssignUsers(null)}
        />
      </div>
      </IQPanelView>
    </>
  );
};


