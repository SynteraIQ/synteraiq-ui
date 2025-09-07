'use client';

import { 
  Button, 
  Card, 
  Badge, 
  IQPanelView,
  HeaderV2 
} from '@synteraiq/design-system';
import { 
  Users, 
  Shield, 
  UserPlus, 
  CreditCard, 
  Settings, 
  Building2,
  Zap,
  Globe
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';

interface AccountIQLandingProps {
  userRole: 'operator' | 'sme' | 'admin';
  userName: string;
  accountSlug: string;
}

export const AccountIQLanding = ({ userRole, userName, accountSlug }: AccountIQLandingProps) => {
  const router = useRouter();
  const slugContext = useSlug();

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };

  const accountModules = [
    {
      id: 'workspace',
      title: 'WorkspaceIQ',
      description: 'Manage workspaces, domains, and project environments.',
      icon: <Building2 className="h-4 w-4" />,
      href: buildPath('/account/workspace'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'compliance', 
      title: 'ComplianceIQ',
      description: 'Roles, permissions, policies, and governance management.',
      icon: <Shield className="h-4 w-4" />,
      href: buildPath('/account/compliance'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'team',
      title: 'TeamIQ',
      description: 'Invite users, manage teams, and handle onboarding.',
      icon: <UserPlus className="h-4 w-4" />,
      href: buildPath('/account/team'),
      status: 'Active', 
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'billing',
      title: 'BillingIQ',
      description: 'Subscriptions, invoices, and usage tracking.',
      icon: <CreditCard className="h-4 w-4" />,
      href: buildPath('/account/billing'),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800',
      available: false
    },
    {
      id: 'integrations',
      title: 'IntegrationsIQ',
      description: 'API keys, webhooks, and external connections.',
      icon: <Zap className="h-4 w-4" />,
      href: buildPath('/account/integrations'),
      status: 'Coming Soon',
      statusColor: 'bg-yellow-100 text-yellow-800', 
      available: false
    },
    {
      id: 'settings',
      title: 'SettingsIQ',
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
      id: 'invite-user', 
      label: 'Invite User',
      onClick: () => router.push(buildPath('/account/team?action=invite'))
    },
    { 
      id: 'manage-compliance', 
      label: 'Manage Compliance',
      onClick: () => router.push(buildPath('/account/compliance'))
    },
    { 
      id: 'workspace-settings', 
      label: 'Workspace Settings',
      onClick: () => router.push(buildPath('/account/workspace'))
    }
  ];

  return (
    <IQPanelView
      inputPlaceholder="Ask about account management, users, permissions, or settings..."
      quickActions={quickActions}
    >
      <div className="px-4 py-1 space-y-2 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-2">
          <HeaderV2 
            title="AccountIQ"
            subtitle={`Manage your ${accountSlug} account with intelligent tools`}
            compact={true}
          />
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
                    <Globe className="w-3 h-3 mr-1.5" />
                    Access {module.title}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Account</div>
            <div className="text-xs text-muted-foreground mt-0.5">{accountSlug}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">Role</div>
            <div className="text-xs text-muted-foreground mt-0.5 capitalize">{userRole}</div>
          </Card>
          <Card className="p-3 text-center">
            <div className="text-sm font-semibold text-foreground">User</div>
            <div className="text-xs text-muted-foreground mt-0.5">{userName}</div>
          </Card>
        </div>
      </div>
    </IQPanelView>
  );
};