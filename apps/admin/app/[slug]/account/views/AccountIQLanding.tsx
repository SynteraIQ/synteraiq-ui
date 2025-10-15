'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Button, Card, Badge, IQPanelView, PlaybookIcon, getPlaybookIconElement, getPlaybookColors, getAccountModuleColors } from '@synteraiq/design-system';
import {
  Shield,
  CreditCard,
  Settings,
  Zap
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSlug } from '@/src/providers/SlugContext';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { tokens } from '@/src/ui/styles/tokens';
import { useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useAuth } from '@/src/providers/AuthContext';
import { WorkspaceSelector } from '@/src/ui/WorkspaceSelector/WorkspaceSelector';
import { usePlaybookWorkspaces } from '@/src/hooks/usePlaybookWorkspaces';
import type { Playbook } from '@/src/types/playbook';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const router = useRouter();
  const slugContext = useSlug();
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { user } = useAuth();

  // Fetch account-licensed playbooks
  const { playbooks, loading: playbooksLoading } = useAccountPlaybooks(user?.account_id);

  // Smart redirect: If only 1 workspace, go there directly (optional, can be disabled)
  // Uncomment to enable auto-redirect for single-workspace accounts
  // const { isChecking, shouldRedirect } = useSmartAccountRedirect(accountSlug, true);

  // State for workspace selector
  const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook | null>(null);
  const [showWorkspaceSelector, setShowWorkspaceSelector] = useState(false);

  // Fetch workspaces where selected playbook is enabled
  const { workspaces, loading: workspacesLoading } = usePlaybookWorkspaces(selectedPlaybook?.id);

  // Smart navigation handler - minimize clicks!
  const handlePlaybookClick = useCallback((playbook: Playbook) => {
    setSelectedPlaybook(playbook);
    // Wait a tick for workspaces to be fetched if not already
    setTimeout(() => setShowWorkspaceSelector(true), 100);
  }, []);

  // Auto-navigate if only one workspace (minimize clicks!)
  const handleWorkspaceSelected = useCallback((workspace: { slug: string }) => {
    if (selectedPlaybook) {
      const route = selectedPlaybook.route_base || selectedPlaybook.slug;
      router.push(`/${accountSlug}/account/workspaces/${workspace.slug}/${route}`);
      setShowWorkspaceSelector(false);
      setSelectedPlaybook(null);
    }
  }, [selectedPlaybook, accountSlug, router]);

  // Effect: Auto-navigate if only 1 workspace
  useEffect(() => {
    if (selectedPlaybook && workspaces && workspaces.length === 1 && !workspacesLoading) {
      // Only 1 workspace - navigate directly!
      const route = selectedPlaybook.route_base || selectedPlaybook.slug;
      router.push(`/${accountSlug}/account/workspaces/${workspaces[0].slug}/${route}`);
      setShowWorkspaceSelector(false);
      setSelectedPlaybook(null);
    }
  }, [selectedPlaybook, workspaces, workspacesLoading, accountSlug, router]);

  // Helper to build paths with slug
  const buildPath = (path: string) => {
    if (slugContext) {
      return slugContext.getPath(path);
    }
    return path;
  };


  const accountModules = [
    {
      id: 'business-units',
      title: 'Business Units',
      description: 'Manage business units and configurations.',
      icon: getPlaybookIconElement('building-2', 'h-4 w-4'),
      href: buildPath('/account/workspaces'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'users',
      title: 'Users',
      description: 'Invite and manage users.',
      icon: getPlaybookIconElement('users', 'h-4 w-4'),
      href: buildPath('/account/users'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
      available: true
    },
    {
      id: 'roles',
      title: 'Roles & Permissions',
      description: 'Manage roles and access controls.',
      icon: getPlaybookIconElement('shield', 'h-4 w-4'),
      href: buildPath('/account/roles'),
      status: 'Active',
      statusColor: 'bg-green-100 text-green-800',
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
      <div className="px-6 py-6 space-y-8">
        {/* Licensed Playbooks Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Playbooks</h2>
              <p className="text-sm text-muted-foreground mt-1">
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
              {playbooks.map((playbook) => {
                const colors = getPlaybookColors(playbook.slug);
                return (
                  <Card
                    key={playbook.id}
                    className={`p-4 border-l-4 ${colors.border} hover:shadow-md cursor-pointer transition-all`}
                    onClick={() => handlePlaybookClick(playbook)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Colored icon circle */}
                      <div className={`flex-shrink-0 p-2 rounded-lg ${colors.iconBg}`}>
                        <PlaybookIcon name={playbook.icon} className={`h-5 w-5 ${colors.iconColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-foreground mb-1">
                          {playbook.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {playbook.description}
                        </p>
                        {playbook.domain && (
                          <Badge variant="secondary" className="text-xs mt-2">
                            {playbook.domain}
                          </Badge>
                        )}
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
              Configure users, permissions, and business units
            </p>
          </div>

          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {accountModules.map((module) => {
              const colors = getAccountModuleColors(module.id);
              return (
                <Card
                  key={module.id}
                  className={`p-4 border-l-4 ${colors.border} ${
                    module.available
                      ? 'hover:shadow-md cursor-pointer'
                      : 'opacity-60 cursor-not-allowed'
                  } transition-all`}
                  onClick={() => handleModuleClick(module)}
                >
                  <div className="flex items-start gap-3">
                    {/* Colored icon circle */}
                    <div className={`flex-shrink-0 p-2 rounded-lg ${colors.iconBg}`}>
                      <div className={colors.iconColor}>{module.icon}</div>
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

      {/* Workspace Selector Dialog */}
      <WorkspaceSelector
        open={showWorkspaceSelector}
        onClose={() => {
          setShowWorkspaceSelector(false);
          setSelectedPlaybook(null);
        }}
        playbookName={selectedPlaybook?.name || ''}
        workspaces={workspaces}
        onSelectWorkspace={handleWorkspaceSelected}
        loading={workspacesLoading}
      />
    </IQPanelView>
  );
};