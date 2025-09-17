'use client';

import { QuickAction } from '@/src/config/iq-quick-actions';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useSlug } from '@/src/providers/SlugContext';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
  Card,
  HeaderV2,
  IQPanelView,
  MetricCard
} from '@synteraiq/design-system';
import {
  AlertCircle,
  Building2,
  FileText,
  Lock,
  Shield,
  Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ComplianceIQViewProps {
  userName: string;
  userRole: 'operator' | 'sme' | 'admin';
  accountSlug: string;
}

export const ComplianceIQView = ({ userName, userRole, accountSlug }: ComplianceIQViewProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const { hasPermissions } = usePermissions();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  // hello
  // Define compliance modules (no API call)
  const complianceModules = [
    {
      id: 'workspaces',
      title: 'Workspaces IQ',
      description: 'Manage workspaces and access controls',
      icon: <Building2 className="h-5 w-5 text-primary" />,
      href: buildPath('/account/compliance/workspaces'),
      available: hasPermissions([PERMISSIONS.CAPEX.READ]),
    },
    {
      id: 'departments',
      title: 'Departments IQ',
      description: 'Organize teams and departments with reporting structures',
      icon: <Building2 className="h-5 w-5 text-primary" />,
      href: buildPath('/account/compliance/departments'),
      available: hasPermissions(PERMISSIONS.DEPARTMENTS.READ),
    },
    {
      id: 'users',
      title: 'Users IQ',
      description: 'Manage user accounts, profiles, and access controls',
      icon: <Users className="h-5 w-5 text-primary" />,
      href: buildPath('/account/compliance/users'),
      available: hasPermissions(PERMISSIONS.USERS.READ),
    },
    {
      id: 'roles',
      title: 'Roles IQ',
      description: 'Define and manage role hierarchies with permissions',
      icon: <Shield className="h-5 w-5 text-primary" />,
      href: buildPath('/account/compliance/roles'),
      available: hasPermissions(PERMISSIONS.ROLES.READ),
    },

    {
      id: 'policies',
      title: 'Policies IQ',
      description: 'Create and enforce compliance policies with monitoring',
      icon: <FileText className="h-5 w-5 text-primary" />,
      href: buildPath('/account/compliance/policies'),
      available: false
    },
    {
      id: 'audit',
      title: 'Audit IQ',
      description: 'Track all system activities with comprehensive trails',
      icon: <AlertCircle className="h-5 w-5 text-primary" />,
      href: buildPath('/account/compliance/audit'),
      available: false
    }
  ];

  const handleModuleClick = (href: string) => {
    router.push(href);
  };

  const quickActions: QuickAction[] = [
    {
      id: 'add-user',
      label: '👤 Add New User',
      onClick: () => router.push(buildPath('/account/compliance/users?view=invite-user')),
      when: () => hasPermissions(PERMISSIONS.USERS.CREATE)
    },
    {
      id: 'create-role',
      label: '🛡️ Create Role',
      onClick: () => router.push(buildPath('/account/compliance/roles?view=create-role')),
      when: () => hasPermissions(PERMISSIONS.ROLES.CREATE)
    },
    {
      id: 'view-audit',
      label: '📋 View Audit Logs',
      onClick: () => router.push(buildPath('/account/compliance/audit')),
      when: () => hasPermissions(PERMISSIONS.AUDIT.READ)
    }
  ];

  return (
    <IQPanelView
      inputPlaceholder="Ask about users, roles, permissions, or compliance policies..."
      quickActions={quickActions}
    >
      <HeaderV2
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
      />

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-2">
          <h1 className="text-xl font-semibold text-foreground mb-1">
            Intelligent compliance and access management
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage users, roles, departments, and permissions with automated policy enforcement
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard
            title="Total Users"
            value="-"
            icon={Users}
            subtitle="Coming Soon"
            color="default"
          />
          <MetricCard
            title="Active Roles"
            value="-"
            icon={Shield}
            subtitle="Coming Soon"
            color="default"
          />
          <MetricCard
            title="Departments"
            value="-"
            icon={Building2}
            subtitle="Coming Soon"
            color="default"
          />
          <MetricCard
            title="Active Policies"
            value="-"
            icon={Lock}
            subtitle="Coming Soon"
            color="default"
          />
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {complianceModules.map((module) => (
            <Card
              key={module.id}
              className={`p-4 transition-shadow ${module.available
                ? 'hover:shadow-lg cursor-pointer group'
                : 'opacity-60 cursor-not-allowed'
                }`}
              onClick={module.available ? () => handleModuleClick(module.href) : undefined}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-1.5 rounded-lg transition-colors ${module.available
                  ? 'bg-primary/10 group-hover:bg-primary/20'
                  : 'bg-muted'
                  }`}>
                  <div className="h-4 w-4">
                    {module.icon}
                  </div>
                </div>
                <h3 className="text-sm font-semibold">{module.title}</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                {module.description}
              </p>
              {!module.available && (
                <p className="text-xs text-muted-foreground mt-2 italic">
                  Coming Soon
                </p>
              )}
            </Card>
          ))}
        </div>

      </div>
    </IQPanelView>
  );
};