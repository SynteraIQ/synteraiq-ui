'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView,
  HeaderV2
} from '@synteraiq/design-system';
import {
  UserCheck,
  Plus,
  Settings,
  Users,
  Key,
  Shield,
  Copy,
  Trash2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';

interface RoleIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const RoleIQView = ({ userName, userRole, accountSlug }: RoleIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const quickActions = [
    { 
      id: 'create-role', 
      label: 'Create Role',
      onClick: () => router.push(buildPath('/account/rbac/roles/create'))
    },
    { 
      id: 'role-templates', 
      label: 'Role Templates',
      onClick: () => router.push(buildPath('/account/rbac/roles/templates'))
    },
    { 
      id: 'bulk-assign', 
      label: 'Bulk Assign',
      onClick: () => router.push(buildPath('/account/rbac/roles/bulk'))
    },
    { 
      id: 'back-rbac', 
      label: 'Back to RBACIQ',
      onClick: () => router.push(buildPath('/account/rbac'))
    }
  ];

  // Mock roles data - in real app, this would come from API
  const mockRoles = [
    {
      id: 'admin',
      name: 'Account Admin',
      description: 'Full system access across all domains',
      userCount: 2,
      permissions: ['*'],
      color: 'bg-red-100 text-red-800',
      canEdit: userRole === 'admin',
      isSystemRole: true
    },
    {
      id: 'finance-manager',
      name: 'Finance Manager',
      description: 'Finance domain management and team oversight',
      userCount: 3,
      permissions: ['finance.*', 'users.read', 'reports.read'],
      color: 'bg-blue-100 text-blue-800',
      canEdit: userRole === 'admin',
      isSystemRole: false
    },
    {
      id: 'finance-analyst',
      name: 'Finance Analyst',
      description: 'Finance operations and reporting',
      userCount: 8,
      permissions: ['finance.read', 'finance.write', 'reports.read'],
      color: 'bg-green-100 text-green-800',
      canEdit: userRole === 'admin',
      isSystemRole: false
    },
    {
      id: 'project-manager',
      name: 'Project Manager',
      description: 'Project management across domains',
      userCount: 5,
      permissions: ['projects.*', 'finance.read', 'users.read'],
      color: 'bg-purple-100 text-purple-800',
      canEdit: userRole === 'admin',
      isSystemRole: false
    },
    {
      id: 'viewer',
      name: 'Viewer',
      description: 'Read-only access to permitted areas',
      userCount: 12,
      permissions: ['*.read'],
      color: 'bg-gray-100 text-gray-800',
      canEdit: userRole === 'admin',
      isSystemRole: true
    }
  ];

  const roleActions = [
    {
      id: 'create',
      title: 'Create Custom Role',
      description: 'Build roles with specific permission sets.',
      icon: <Plus className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/roles/create')),
      available: userRole === 'admin'
    },
    {
      id: 'templates',
      title: 'Role Templates',
      description: 'Pre-built role templates for common scenarios.',
      icon: <Copy className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/roles/templates')),
      available: userRole === 'admin'
    },
    {
      id: 'permissions',
      title: 'Permission Matrix',
      description: 'View all permissions across roles.',
      icon: <Key className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/permissions')),
      available: true
    },
    {
      id: 'assignment',
      title: 'Role Assignment',
      description: 'Assign roles to users in bulk.',
      icon: <Users className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/roles/assignment')),
      available: userRole === 'admin'
    }
  ].filter(action => action.available);

  const handleRoleAction = (roleId: string, action: 'edit' | 'duplicate' | 'delete' | 'assign') => {
    const basePath = buildPath('/account/rbac/roles');
    switch(action) {
      case 'edit':
        router.push(`${basePath}/edit/${roleId}`);
        break;
      case 'duplicate':
        router.push(`${basePath}/create?template=${roleId}`);
        break;
      case 'delete':
        // Would show confirmation dialog in real app
        console.log(`Delete role ${roleId}`);
        break;
      case 'assign':
        router.push(`${basePath}/assign/${roleId}`);
        break;
    }
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about roles, permissions, or access management..."
      quickActions={quickActions}
      showQuickActions={true}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="RoleIQ"
            subtitle={`Role management for ${accountSlug} • ${mockRoles.length} roles defined`}
            compact={true}
          />
        </div>

        {/* Role Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {roleActions.map((action) => (
            <Card 
              key={action.id}
              className="p-3 transition-all duration-200 hover:shadow-md cursor-pointer hover:scale-[1.02] border-border"
              onClick={action.action}
            >
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                  {action.icon}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{action.title}</h3>
                  <p className="text-xs text-muted-foreground">{action.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Roles List */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-foreground mb-2">Current Roles</h3>
          {mockRoles.map((role) => (
            <Card key={role.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-md bg-primary/10 text-primary">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-semibold text-foreground">{role.name}</h4>
                      {role.isSystemRole && (
                        <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                          System
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{role.description}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-xs text-muted-foreground">
                        <Users className="h-3 w-3 inline mr-1" />
                        {role.userCount} users
                      </span>
                      <span className="text-xs text-muted-foreground">
                        <Key className="h-3 w-3 inline mr-1" />
                        {role.permissions.length} permissions
                      </span>
                    </div>
                  </div>
                </div>

                {/* Role Actions */}
                {role.canEdit && (
                  <div className="flex items-center space-x-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => handleRoleAction(role.id, 'assign')}
                    >
                      <Users className="w-3 h-3 mr-1" />
                      Assign
                    </Button>
                    {!role.isSystemRole && (
                      <>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => handleRoleAction(role.id, 'duplicate')}
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => handleRoleAction(role.id, 'edit')}
                        >
                          <Settings className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Stats Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Total Roles</div>
            <div className="text-xs text-muted-foreground mt-0.5">{mockRoles.length}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Custom Roles</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {mockRoles.filter(r => !r.isSystemRole).length}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Total Users</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {mockRoles.reduce((sum, role) => sum + role.userCount, 0)}
            </div>
          </Card>
        </div>

        {/* Access Notice */}
        {userRole !== 'admin' && (
          <Card className="p-3 bg-blue-50 border-blue-200 mt-4">
            <div className="flex items-start space-x-2">
              <Shield className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-blue-800 font-medium">Limited Access</p>
                <p className="text-xs text-blue-700 mt-1">
                  You can view roles and permissions but cannot create or modify them. 
                  Contact an admin to request role changes.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};