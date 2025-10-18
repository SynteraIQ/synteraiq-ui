'use client';

import React from 'react';
import { Card, IQPanelView } from '@synteraiq/design-system';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { useSmartNavigation } from '@/src/hooks/useSmartNavigation';
import { useAccountPlaybooks } from '@/src/hooks/usePlaybooks';
import { useAuth } from '@/src/providers/AuthContext';
import { useWorkspacesCache } from '@/src/hooks/useWorkspacesCache';
import { Users, Briefcase, Shield, Activity } from 'lucide-react';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const { smartGoBack, breadcrumbs, navigateToBreadcrumb } = useSmartNavigation();
  const { user } = useAuth();

  // Fetch account-licensed playbooks (for stats count)
  const { playbooks } = useAccountPlaybooks(user?.account_id);
  
  // Fetch workspaces (business units) for stats
  const { data: workspacesData } = useWorkspacesCache();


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

      </div>
    </IQPanelView>
  );
};