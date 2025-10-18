'use client';

import React from 'react';
import { Card, Badge, IQPanelView, PlaybookIcon, getPlaybookColors, getAccountModuleColors } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useAuth } from '@/src/providers/AuthContext';
import { useWorkspacesCache } from '@/src/hooks/useWorkspacesCache';
import { Users, Briefcase, Shield, TrendingUp, Activity } from 'lucide-react';
import type { Playbook } from '@/src/types/playbook';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const router = useRouter();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { user } = useAuth();

  // Fetch account-licensed playbooks
  const { playbooks, loading: playbooksLoading } = useAccountPlaybooks(user?.account_id);
  
  // Fetch workspaces (business units) for stats
  const { data: workspacesData } = useWorkspacesCache();

  // Simple navigation handler - playbooks are enabled at account level
  const handlePlaybookClick = (playbook: Playbook) => {
    // Navigate directly to the playbook at account level
    const route = playbook.route_base || playbook.slug;
    router.push(`/${accountSlug}/${route}`);
  };

  // Helper to build paths with account slug
  const buildPath = (path: string) => {
    return `/${accountSlug}${path}`;
  };


  const accountModules = [
    {
      id: 'business-units',
      title: 'Business Units',
      description: 'Manage business units and configurations.',
      iconName: 'briefcase',
      href: buildPath('/account/workspaces'),
      status: 'Active',
      available: true
    },
    {
      id: 'users',
      title: 'Users',
      description: 'Invite and manage users.',
      iconName: 'users',
      href: buildPath('/account/users'),
      status: 'Active',
      available: true
    },
    {
      id: 'roles',
      title: 'Roles & Permissions',
      description: 'Manage roles and access controls.',
      iconName: 'shield',
      href: buildPath('/account/roles'),
      status: 'Active',
      available: true
    }

    // {
    //   id: 'billing',
    //   title: 'Billing',
    //   description: 'Subscriptions, invoices, and usage tracking.',
    //   icon: <CreditCard className="h-4 w-4" />,
    //   href: buildPath('/account/billing'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // },
    // {
    //   id: 'integrations',
    //   title: 'Integrations',
    //   description: 'API keys, webhooks, and external connections.',
    //   icon: <Zap className="h-4 w-4" />,
    //   href: buildPath('/account/integrations'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // },
    // {
    //   id: 'settings',
    //   title: 'Settings',
    //   description: 'Account preferences, compliance, and data retention.',
    //   icon: <Settings className="h-4 w-4" />,
    //   href: buildPath('/account/settings'),
    //   status: 'Coming Soon',
    //   statusColor: 'bg-yellow-100 text-yellow-800',
    //   available: false
    // }
  ];

  const handleModuleClick = (module: typeof accountModules[0]) => {
    if (module.available) {
      router.push(module.href);
    }
  };


  return (
    <IQPanelView inputPlaceholder="Ask about account management, users, permissions, or settings...">
      {/* Header with Navigation - No workspace context needed for account pages */}
      <HeaderWithContext
        navigationStyle="breadcrumb"
        onBack={smartGoBack}
        breadcrumbs={breadcrumbs}
        onBreadcrumbNavigate={navigateToBreadcrumb}
        showWorkspaceContext={false}
        compact
      />

      {/* Dashboard Content */}
      <div className="px-4 py-4 space-y-6 max-w-7xl mx-auto">
        
        {/* Welcome Section */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.first_name || 'User'}!
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here's what's happening with your account today
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
          {/* Business Units Stat */}
          <Card className="p-4 border-l-4 border-l-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Business Units</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {workspacesData?.data?.length || 0}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
                <Briefcase className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </Card>

          {/* Users Stat */}
          <Card className="p-4 border-l-4 border-l-emerald-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Total Users</p>
                <p className="text-2xl font-bold text-foreground mt-1">--</p>
                <p className="text-xs text-muted-foreground mt-0.5">Coming soon</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <Users className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </Card>

          {/* Playbooks Stat */}
          <Card className="p-4 border-l-4 border-l-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Active Playbooks</p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {playbooks.length}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/30">
                <Activity className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </Card>

          {/* Roles Stat */}
          <Card className="p-4 border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Roles & Permissions</p>
                <p className="text-2xl font-bold text-foreground mt-1">--</p>
                <p className="text-xs text-muted-foreground mt-0.5">Coming soon</p>
              </div>
              <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                <Shield className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Access - Playbooks */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Quick Access</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Jump into your AI-powered playbooks
              </p>
            </div>
            {!playbooksLoading && playbooks.length > 0 && (
              <Badge variant="outline" className="text-xs">
                {playbooks.length} Active
              </Badge>
            )}
          </div>

          {playbooksLoading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </Card>
              ))}
            </div>
          ) : playbooks.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {playbooks.map((playbook: any) => {
                const colors = getPlaybookColors(playbook.slug);
                return (
                  <Card
                    key={playbook.id}
                    className="p-5 border-l-4 hover:shadow-lg cursor-pointer transition-all duration-200 hover:scale-[1.02]"
                    style={{ borderLeftColor: colors.hex }}
                    onClick={() => handlePlaybookClick(playbook as any)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Colored icon circle */}
                      <div className="flex-shrink-0 p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}15` }}>
                        <span style={{ color: colors.hex }}>
                          <PlaybookIcon name={playbook.icon} className="h-5 w-5" />
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-foreground mb-1">
                          {playbook.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {playbook.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No playbooks licensed yet. Contact support to add playbooks to your account.
              </p>
            </Card>
          )}
        </div>

        {/* Account Management Section */}
        <div>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-foreground">Account Management</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your organization's settings and access
            </p>
          </div>

          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {accountModules.map((module) => {
              const colors = getAccountModuleColors(module.id);
              return (
                <Card
                  key={module.id}
                  className={`p-5 border-l-4 transition-all duration-200 ${
                    module.available
                      ? 'hover:shadow-lg cursor-pointer hover:scale-[1.02]'
                      : 'opacity-60 cursor-not-allowed'
                  }`}
                  style={{ borderLeftColor: colors.hex }}
                  onClick={() => handleModuleClick(module)}
                >
                  <div className="flex items-start gap-3">
                    {/* Colored icon circle */}
                    <div className="flex-shrink-0 p-2 rounded-lg" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name={module.iconName} className="h-5 w-5" />
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-sm font-semibold text-foreground">{module.title}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground">{module.description}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </IQPanelView>
  );
};