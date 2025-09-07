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

  const rbacFeatures = [
    {
      id: 'users',
      title: 'User Management',
      description: 'View, invite, and manage users across your organization.',
      icon: <Users className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/users')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'roles',
      title: 'Role Management',
      description: 'Create and configure roles with specific permissions.',
      icon: <UserCheck className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/roles')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'permissions',
      title: 'Permission Matrix',
      description: 'View and configure granular access permissions.',
      icon: <Key className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/permissions')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'audit',
      title: 'Access Audit',
      description: 'Track user activities and permission changes.',
      icon: <Eye className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/audit')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'invite',
      title: 'Invite Users',
      description: 'Send invitations to new team members.',
      icon: <UserPlus className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/invite')),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'security',
      title: 'Security Settings',
      description: 'Configure SSO, MFA, and security policies.',
      icon: <Lock className="h-4 w-4" />,
      action: () => router.push(buildPath('/account/rbac/security')),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800',
      available: false
    }
  ];

  // Filter features based on user role
  const availableFeatures = rbacFeatures.filter(feature => {
    // Only admins can see all features
    if (userRole === 'admin') return true;
    
    // SMEs can see user management and audit
    if (userRole === 'sme') {
      return ['users', 'audit', 'permissions'].includes(feature.id);
    }
    
    // Operators can only see basic views
    return ['users', 'permissions'].includes(feature.id);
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

        {/* RBAC Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {availableFeatures.map((feature) => (
            <Card 
              key={feature.id}
              className={`p-4 transition-all duration-200 ${
                feature.available 
                  ? 'hover:shadow-md cursor-pointer hover:scale-[1.02] border-border' 
                  : 'opacity-60 cursor-not-allowed border-muted'
              }`}
              onClick={feature.available ? feature.action : undefined}
            >
              {/* Header with Icon and Status */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                    {feature.icon}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {feature.title}
                  </h3>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-xs px-2 py-0.5 ${feature.statusColor} border-0`}
                >
                  {feature.status}
                </Badge>
              </div>

              {/* Description */}
              <p className="text-xs text-muted-foreground leading-relaxed">
                {feature.description}
              </p>

              {/* Action Button */}
              {feature.available && (
                <div className="mt-3">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-7 px-3 text-xs w-full justify-start hover:bg-primary/5"
                  >
                    <Shield className="w-3 h-3 mr-1.5" />
                    {feature.id === 'invite' ? 'Send Invites' : 'Manage'}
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