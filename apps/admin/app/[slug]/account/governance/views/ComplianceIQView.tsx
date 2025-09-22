'use client';

import { QuickAction } from '@/src/config/iq-quick-actions';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useSlug } from '@/src/providers/SlugContext';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import {
  Card,
  HeaderV2,
  IQPanelView
} from '@synteraiq/design-system';
import {
  AlertCircle,
  Building2,
  FileText,
  Shield,
  Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ComplianceIQViewProps {
  accountSlug: string;
}

export const ComplianceIQView = ({ accountSlug }: ComplianceIQViewProps) => {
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

  // Governance modules organized by category
  const organizationalModules = [
    {
      id: 'departments',
      title: 'Departments',
      description: 'Organize teams and departments with reporting structures',
      icon: <Building2 className="h-5 w-5 text-primary" />,
      href: buildPath('/account/governance/departments'),
      available: hasPermissions(PERMISSIONS.DEPARTMENT.READ),
    },
  ];

  const accessManagementModules = [
    {
      id: 'roles',
      title: 'Roles & Permissions',
      description: 'Define and manage role hierarchies with permissions',
      icon: <Shield className="h-5 w-5 text-primary" />,
      href: buildPath('/account/governance/roles'),
      available: hasPermissions(PERMISSIONS.ROLE.READ),
    },
    {
      id: 'users',
      title: 'Users',
      description: 'Manage user accounts, profiles, and access controls',
      icon: <Users className="h-5 w-5 text-primary" />,
      href: buildPath('/account/governance/users'),
      available: hasPermissions(PERMISSIONS.USER.READ),
    },
  ];

  const complianceModules = [
    {
      id: 'policies',
      title: 'Policies',
      description: 'Create and enforce compliance policies with monitoring',
      icon: <FileText className="h-5 w-5 text-primary" />,
      href: buildPath('/account/governance/policies'),
      available: false
    },
    {
      id: 'audit',
      title: 'Audit Logs',
      description: 'Track all system activities with comprehensive audit trails',
      icon: <AlertCircle className="h-5 w-5 text-primary" />,
      href: buildPath('/account/governance/audit'),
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
      onClick: () => router.push(buildPath('/account/governance/users?view=invite-user')),
      when: () => hasPermissions(PERMISSIONS.USER.CREATE)
    },
    {
      id: 'create-role',
      label: '🛡️ Create Role',
      onClick: () => router.push(buildPath('/account/governance/roles?view=create-role')),
      when: () => hasPermissions(PERMISSIONS.ROLE.CREATE)
    },
    {
      id: 'view-audit',
      label: '📋 View Audit Logs',
      onClick: () => router.push(buildPath('/account/governance/audit')),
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
            Intelligent governance and access management
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage users, roles, departments, and permissions with automated policy enforcement
          </p>
        </div>

        {/* Governance Modules - Organized by Category */}
        <div className="space-y-4">

          {/* Organizational Structure */}
          <div>
            <h2 className="text-sm font-medium text-foreground mb-2 px-1">Organizational Structure</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {organizationalModules.map((module) => (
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

          {/* Access Management */}
          <div>
            <h2 className="text-sm font-medium text-foreground mb-2 px-1">Access Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {accessManagementModules.map((module) => (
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

          {/* Compliance & Monitoring */}
          <div>
            <h2 className="text-sm font-medium text-foreground mb-2 px-1">Compliance & Monitoring</h2>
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

        </div>

      </div>
    </IQPanelView>
  );
};