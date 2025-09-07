'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Badge, Card, Header, IQPanelView, useIqPanel } from '@synteraiq/design-system';
import { Search, Plus, Users, Lock, Shield } from 'lucide-react';
import { useRBAC } from '@/src/providers/RBACContext';
import { useFetchRoles } from '@/src/features/rbac/api/useFetchRoles';
import { RoleDetailsSidebar } from '../sidebars/RoleDetailsSidebar';
import { RolePermissionsSidebar } from '../sidebars/RolePermissionsSidebar';
import { RoleUsersSidebar } from '../sidebars/RoleUsersSidebar';

export function RolesListView() {
  const router = useRouter();
  const { roles, setRoles, roleSearchQuery, setRoleSearchQuery, setSelectedRole } = useRBAC();
  const { updateActiveView, SidebarButton } = useIqPanel();
  const [filteredRoles, setFilteredRoles] = useState(roles);
  
  const { data: fetchedRoles, isLoading } = useFetchRoles();

  useEffect(() => {
    if (fetchedRoles) {
      setRoles(fetchedRoles);
    }
  }, [fetchedRoles, setRoles]);

  useEffect(() => {
    const filtered = roles.filter(role => {
      const searchLower = roleSearchQuery.toLowerCase();
      return (
        role.name.toLowerCase().includes(searchLower) ||
        role.description.toLowerCase().includes(searchLower)
      );
    });
    setFilteredRoles(filtered);
  }, [roleSearchQuery, roles]);

  const handleGoBack = () => {
    router.push('/[slug]/account');
  };

  const handleCreateRole = () => {
    updateActiveView('create-role');
  };

  const handleRoleClick = (role: typeof roles[0]) => {
    setSelectedRole(role);
  };

  // Quick actions for Roles management
  const quickActions = [
    {
      id: 'create-role',
      label: 'Create new role',
      userPrompt: 'Help me create a new role with appropriate permissions',
    },
    {
      id: 'clone-role',
      label: 'Clone existing role',
      userPrompt: 'How can I duplicate an existing role with modifications?',
    },
    {
      id: 'audit-permissions',
      label: 'Audit role permissions',
      userPrompt: 'Review and audit all role permissions for security',
    },
    {
      id: 'role-hierarchy',
      label: 'View role hierarchy',
      userPrompt: 'Show me the hierarchy and relationships between roles',
    },
  ];

  // Sidebar tabs
  const sidebarTabs = [
    { id: 'details', label: 'Details', component: <RoleDetailsSidebar /> },
    { id: 'permissions', label: 'Permissions', component: <RolePermissionsSidebar /> },
    { id: 'users', label: 'Users', component: <RoleUsersSidebar /> },
  ];

  return (
    <IQPanelView 
      quickActions={quickActions} 
      sidebarTabs={sidebarTabs} 
      inputPlaceholder="Ask about roles, permissions, or get help with access control..."
    >
      <Header
        backButton
        onBack={handleGoBack}
        title="Roles Management"
        description="Define roles and configure permissions"
        icon={<Shield className="h-4 w-4 text-blue-600" />}
        rightElements={
          <>
            <div className="flex-1 max-w-lg mr-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search roles..."
                  value={roleSearchQuery}
                  onChange={(e) => setRoleSearchQuery(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
            </div>
            <Button onClick={handleCreateRole} size="sm" variant="outline">
              <Plus className="h-4 w-4 mr-1" />
              Create Role
            </Button>
            <SidebarButton />
          </>
        }
      />

      {/* Roles List */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-sm text-muted-foreground">Loading roles...</div>
          </div>
        ) : filteredRoles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <div className="text-sm text-muted-foreground">
              {roleSearchQuery ? 'No roles found matching your search' : 'No roles defined yet'}
            </div>
            {!roleSearchQuery && (
              <Button onClick={handleCreateRole} variant="link" size="sm" className="mt-2">
                Create your first role
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredRoles.map((role) => (
              <Card
                key={role.id}
                className="p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => handleRoleClick(role)}
              >
                <div className="flex items-start justify-between mb-2">
                  <Shield className="h-5 w-5 text-primary" />
                  {role.is_system && (
                    <Badge variant="secondary" className="h-5 text-xs">
                      <Lock className="h-3 w-3 mr-1" />
                      System
                    </Badge>
                  )}
                </div>
                <h3 className="text-sm font-medium mb-1">{role.name}</h3>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {role.description}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {role.user_count} {role.user_count === 1 ? 'user' : 'users'}
                  </div>
                  <div>
                    {role.permissions.length} permissions
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </IQPanelView>
  );
}