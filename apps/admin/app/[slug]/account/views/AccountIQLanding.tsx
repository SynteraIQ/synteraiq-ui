'use client';

import React from 'react';
import { Card, Badge, IQPanelView, PlaybookIcon, getPlaybookColors, getAccountModuleColors } from '@synteraiq/design-system';
import { useRouter } from 'next/navigation';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useAuth } from '@/src/providers/AuthContext';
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

      {/* Account Content */}
      <div className="px-4 py-4 space-y-6 max-w-7xl mx-auto">
        {/* Licensed Playbooks Section */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-semibold text-foreground tracking-tight">Playbooks</h2>
              <p className="text-sm text-muted-foreground mt-1.5">
                AI-powered playbooks available for your account
              </p>
            </div>
            {!playbooksLoading && (
              <Badge variant="outline" className="text-xs">
                {playbooks.length} Licensed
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
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-foreground tracking-tight">Account Management</h2>
            <p className="text-sm text-muted-foreground mt-1.5">
              Configure users, permissions, and business units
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