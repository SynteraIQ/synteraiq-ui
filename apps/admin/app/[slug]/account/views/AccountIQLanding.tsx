'use client';

import {
  Button,
  Card,
  Badge,
  IQPanelView
} from '@synteraiq/design-system';
import {
  Shield,
  CreditCard,
  Settings,
  Zap,
  Building2,
  Users
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const accountModules = [
    {
      id: 'workspaces',
      title: 'Workspaces',
      description: 'Manage workspaces, domains, and configurations.',
      icon: <Building2 className="h-4 w-4" />,
      href: buildPath('/account/workspaces'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'departments',
      title: 'Departments',
      description: 'Organize teams and departments with reporting structures.',
      icon: <Building2 className="h-4 w-4" />,
      href: buildPath('/account/departments'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'users',
      title: 'Users',
      description: 'Invite and manage users.',
      icon: <Users className="h-4 w-4" />,
      href: buildPath('/account/users'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'roles',
      title: 'Roles & Permissions',
      description: 'Manage roles and access controls.',
      icon: <Shield className="h-4 w-4" />,
      href: buildPath('/account/roles'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    
    {
      id: 'billing',
      title: 'Billing',
      description: 'Subscriptions, invoices, and usage tracking.',
      icon: <CreditCard className="h-4 w-4" />,
      href: buildPath('/account/billing'),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800',
      available: false
    },
    {
      id: 'integrations',
      title: 'Integrations',
      description: 'API keys, webhooks, and external connections.',
      icon: <Zap className="h-4 w-4" />,
      href: buildPath('/account/integrations'),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800',
      available: false
    },
    {
      id: 'settings',
      title: 'Settings',
      description: 'Account preferences, compliance, and data retention.',
      icon: <Settings className="h-4 w-4" />,
      href: buildPath('/account/settings'),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800',
      available: false
    }
  ];

  const handleModuleClick = (module: typeof accountModules[0]) => {
    if (module.available) {
      router.push(module.href);
    }
  };

  const quickActions = [
    {
      id: 'manage-workspaces',
      label: 'Manage Workspaces',
      onClick: () => router.push(buildPath('/account/workspaces'))
    },
    {
      id: 'manage-departments',
      label: 'Manage Departments',
      onClick: () => router.push(buildPath('/account/departments'))
    },
    {
      id: 'manage-governance',
      label: 'Manage Governance',
      onClick: () => router.push(buildPath('/account/governance'))
    },
    {
      id: 'view-settings',
      label: 'Settings',
      onClick: () => router.push(buildPath('/account/settings'))
    }
  ];

  return (
    <IQPanelView
      inputPlaceholder="Ask about account management, users, permissions, or settings..."
      quickActions={quickActions}
    >
      {/* Header with Navigation - No workspace context needed for account pages */}
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={false}
      />

      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Page Title */}
        <div className="text-center mb-2">
          <h1 className="text-xl font-semibold text-foreground mb-1">Account</h1>
          <p className="text-xs text-muted-foreground">
            Manage your {accountSlug} account with intelligent tools
          </p>
        </div>

        {/* Account Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {accountModules.map((module) => (
            <Card 
              key={module.id}
              className={`p-4 transition-all duration-200 ${
                module.available 
                  ? 'hover:shadow-md cursor-pointer hover:scale-[1.02] border-border' 
                  : 'opacity-60 cursor-not-allowed border-muted'
              }`}
              onClick={() => handleModuleClick(module)}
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
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </IQPanelView>
  );
};