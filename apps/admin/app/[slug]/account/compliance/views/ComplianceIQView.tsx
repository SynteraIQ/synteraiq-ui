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
  FileText,
  Building2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { useComplianceModules } from '@/src/features/compliance/api/useComplianceModules';

interface ComplianceIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const ComplianceIQView = ({ userName, userRole, accountSlug }: ComplianceIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const { data: modulesData, isLoading, error } = useComplianceModules();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  // Loading state
  if (isLoading) {
    return (
      <IQPanelView
        inputPlaceholder="Loading compliance modules..."
        quickActions={[]}
      >
        <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
          <div className="text-center mb-2">
            <HeaderV2 
              title="ComplianceIQ"
              subtitle="Loading..."
              compact={true}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-full mb-1"></div>
                <div className="h-3 bg-muted rounded w-2/3"></div>
              </Card>
            ))}
          </div>
        </div>
      </IQPanelView>
    );
  }

  // Error state
  if (error) {
    return (
      <IQPanelView
        inputPlaceholder="Ask about compliance, policies, users, or governance..."
        quickActions={[]}
      >
        <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
          <div className="text-center mb-2">
            <HeaderV2 
              title="ComplianceIQ"
              subtitle="Error loading modules"
              compact={true}
            />
          </div>
          <Card className="p-4 border-destructive">
            <p className="text-destructive text-sm">
              Failed to load compliance modules. Please try again.
            </p>
          </Card>
        </div>
      </IQPanelView>
    );
  }

  const quickActions = [
    { 
      id: 'manage-users', 
      label: 'Manage Users',
      onClick: () => router.push(buildPath('/account/compliance/users'))
    },
    { 
      id: 'manage-roles', 
      label: 'Manage Roles',
      onClick: () => router.push(buildPath('/account/compliance/roles'))
    },
    { 
      id: 'view-policies', 
      label: 'View Policies',
      onClick: () => router.push(buildPath('/account/compliance/policies'))
    },
    { 
      id: 'back-account', 
      label: 'Back to AccountIQ',
      onClick: () => router.push(buildPath('/account'))
    }
  ];

  // Get modules from API - business logic now handled by backend
  const availableModules = modulesData?.modules || [];

  // Icon mapping for UI display only
  const getModuleIcon = (moduleId: string) => {
    const iconMap: Record<string, React.ReactElement> = {
      'roles': <UserCheck className="h-4 w-4" />,
      'users': <Users className="h-4 w-4" />,
      'policies': <FileText className="h-4 w-4" />,
      'departments': <Building2 className="h-4 w-4" />,
      'permissions': <Key className="h-4 w-4" />,
      'audit': <Eye className="h-4 w-4" />,
      'security': <Lock className="h-4 w-4" />
    };
    return iconMap[moduleId] || <Settings className="h-4 w-4" />;
  };

  const getStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      'Active': 'bg-green-100 text-green-800',
      'Coming Soon': 'bg-yellow-100 text-yellow-800',
      'Disabled': 'bg-gray-100 text-gray-800'
    };
    return colorMap[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <IQPanelView
      inputPlaceholder="Ask about compliance, policies, users, or governance..."
      quickActions={quickActions}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="ComplianceIQ"
            subtitle={`Governance and compliance management for ${accountSlug}`}
            compact={true}
          />
        </div>

        {/* Compliance Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {availableModules.map((module) => (
            <Card 
              key={module.id}
              className={`p-4 transition-all duration-200 ${
                module.available 
                  ? 'hover:shadow-md cursor-pointer hover:scale-[1.02] border-border' 
                  : 'opacity-60 cursor-not-allowed border-muted'
              }`}
              onClick={module.available ? () => router.push(buildPath(module.href)) : undefined}
            >
              {/* Header with Icon and Status */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-1.5">
                  <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                    {getModuleIcon(module.id)}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {module.title}
                  </h3>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-xs px-2 py-0.5 ${getStatusColor(module.status)} border-0`}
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

        {/* Compliance Stats */}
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
            <div className="text-sm font-semibold text-foreground">Compliance Level</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {userRole === 'admin' ? 'Full Management' : 
               userRole === 'sme' ? 'Policy Review' : 'View Access'}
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
                  Your {userRole} role provides {userRole === 'sme' ? 'policy review and limited management' : 'read-only'} access to compliance features. 
                  Contact an admin for full management permissions.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </IQPanelView>
  );
};