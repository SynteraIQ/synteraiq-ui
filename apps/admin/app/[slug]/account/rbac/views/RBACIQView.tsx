'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView,
  HeaderV2
} from '@synteraiq/design-system';
import {
  Shield,
  Users,
  Key,
  UserCheck,
  Settings,
  Eye,
  Lock,
  UserPlus
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';

interface RBACIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const RBACIQView = ({ userName, userRole, accountSlug }: RBACIQViewProps) => {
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
      id: 'manage-users', 
      label: 'Manage Users',
      onClick: () => router.push(buildPath('/account/rbac/users'))
    },
    { 
      id: 'manage-roles', 
      label: 'Manage Roles',
      onClick: () => router.push(buildPath('/account/rbac/roles'))
    },
    { 
      id: 'view-permissions', 
      label: 'View Permissions',
      onClick: () => router.push(buildPath('/account/rbac/permissions'))
    },
    { 
      id: 'back-account', 
      label: 'Back to AccountIQ',
      onClick: () => router.push(buildPath('/account'))
    }
  ];

  const rbacModules = [
    {
      id: 'roles',
      title: 'RoleIQ',
      description: 'Create and manage roles with domain-specific permissions.',
      icon: <UserCheck className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/roles')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true,
      adminOnly: false
    },
    {
      id: 'users',
      title: 'UsersIQ',
      description: 'Manage users, invitations, and user profiles.',
      icon: <Users className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/users')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true,
      adminOnly: false
    },
    {
      id: 'departments',
      title: 'DepartmentsIQ',
      description: 'Organization structure and department management.',
      icon: <Settings className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/departments')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true,
      adminOnly: true
    },
    {
      id: 'permissions',
      title: 'PermissionsIQ',
      description: 'View and configure granular access permissions.',
      icon: <Key className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/permissions')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true,
      adminOnly: false
    },
    {
      id: 'audit',
      title: 'AuditIQ',
      description: 'Track user activities and compliance reporting.',
      icon: <Eye className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/audit')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true,
      adminOnly: false
    },
    {
      id: 'security',
      title: 'SecurityIQ',
      description: 'SSO, MFA, and advanced security policies.',
      icon: <Lock className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/security')),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800',
      available: false,
      adminOnly: true
    }
  ];

  // Filter modules based on user role
  const availableModules = rbacModules.filter(module => {
    // Check if module is available (not "Coming Soon")
    if (!module.available) return false;
    
    // Only admins can see admin-only modules
    if (module.adminOnly && userRole !== 'admin') return false;
    
    // Role-based filtering
    if (userRole === 'admin') return true;
    
    // SMEs can see most modules except departments
    if (userRole === 'sme') {
      return !['departments'].includes(module.id);
    }
    
    // Operators can only see basic modules
    return ['users', 'permissions', 'audit'].includes(module.id);
  });

  return (
    <IQPanelView
      inputPlaceholder="Ask about users, roles, permissions, or access management..."
      quickActions={quickActions}
      showQuickActions={true}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="RBACIQ"
            subtitle={`Role-based access control for ${accountSlug}`}
            compact={true}
          />
        </div>

        {/* RBAC Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {availableModules.map((module) => (
            <Card 
              key={module.id}
              className={`p-4 transition-all duration-200 ${
                module.available 
                  ? 'hover:shadow-md cursor-pointer hover:scale-[1.02] border-border' 
                  : 'opacity-60 cursor-not-allowed border-muted'
              }`}
              onClick={module.available ? module.action : undefined}
            >
              {/* Header with Icon and Status */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                    {module.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {module.title}
                  </h3>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-xs px-2 py-0.5 ${module.statusColor} border-0`}
                >
                  {module.status}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {module.description}
              </p>

              {/* Action Button */}
              {module.available && (
                <div className="mt-3">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-3 text-xs w-full justify-start hover:bg-primary/5"
                  >
                    <Shield className="w-3 h-3 mr-1.5" />
                    Access {module.title}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* RBAC Stats */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Your Role</div>
            <div className="text-xs text-muted-foreground mt-0.5 capitalize">
              {userRole}
            </div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Account</div>
            <div className="text-xs text-muted-foreground mt-0.5">{accountSlug}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Access Level</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {userRole === 'admin' ? 'Full Access' : 
               userRole === 'sme' ? 'Limited Access' : 'View Only'}
            </div>
          </Card>
        </div>

        {/* Role-based Notice */}
        {userRole !== 'admin' && (
          <Card className="p-3 bg-blue-50 border-blue-200 mt-4">
            <div className="flex items-start space-x-2">
              <Shield className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-blue-800 font-medium">Access Notice</p>
                <p className="text-xs text-blue-700 mt-1">
                  Your {userRole} role provides {userRole === 'sme' ? 'limited' : 'read-only'} access to RBAC features. 
                  Contact an admin for additional permissions.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};