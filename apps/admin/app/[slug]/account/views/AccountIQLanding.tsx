'use client';

import React from 'react';
import { IQPanelView, PlaybookIcon, getPlaybookColors, playbookTokens } from '@synteraiq/design-system';
import { useAuth } from '@/src/providers/AuthContext';
import { useRouter } from 'next/navigation';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { ArrowUpRight } from 'lucide-react';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const { user } = useAuth();
  const router = useRouter();
  const { hasPermissions } = usePermissions();

  // Build quick actions with permission checks
  const quickActions = [
    ...(hasPermissions(PERMISSIONS.WORKSPACE.CREATE) ? [{
      id: 'create-organization',
      label: 'Create Organization',
      description: 'Department, Business Unit, or other org unit',
      href: `/${accountSlug}/account/workspaces?action=create`
    }] : []),
    ...(hasPermissions(PERMISSIONS.USER.CREATE) ? [{
      id: 'invite-user',
      label: 'Invite User',
      description: 'Add a new team member',
      href: `/${accountSlug}/account/users?action=invite`
    }] : []),
    ...(hasPermissions(PERMISSIONS.ROLE.CREATE) ? [{
      id: 'create-role',
      label: 'Create Role',
      description: 'Define a new role',
      href: `/${accountSlug}/account/roles?action=create`
    }] : []),
    {
      id: 'view-playbooks',
      label: 'View Playbooks',
      description: 'Explore AI assistants',
      userPrompt: 'Show me all available playbooks and their features'
    }
  ];

  return (
    <IQPanelView 
      quickActions={quickActions}
    >
      {/* Dashboard Content */}
      <div className={`${playbookTokens.spacing.page.padding} ${playbookTokens.spacing.page.gap} ${playbookTokens.spacing.page.maxWidth}`}>
        
        {/* Welcome Section */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground">
            Welcome, {user?.first_name || 'User'}
          </h1>
              <p className="text-sm text-muted-foreground mt-1">
            Manage your account and explore playbooks
          </p>
        </div>

        {/* Playbooks */}
        <div>
          <div className="mb-4">
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Playbooks</h2>
            <p className="text-xs text-muted-foreground/60 mt-1">Workflows + Agents + Integrations + <kbd>Knowledge</kbd></p>
          </div>
          <div className="grid gap-3 grid-cols-1 md:grid-cols-3">
            {/* CapEx */}
            {(() => {
              const colors = getPlaybookColors('capex');
              return (
                <div 
                  className="p-4 rounded-lg border bg-card hover:shadow-sm transition-all duration-200 cursor-pointer group"
                  style={{ borderColor: `${colors.hex}40` }}
                  onClick={() => router.push(`/${accountSlug}/finance/capex`)}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-md" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="trending-up" className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-foreground">AI CapEx Assistant</h3>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Proposals</span>
                      <span className="font-medium">12</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Pending</span>
                      <span className="font-medium">3</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Field Operations */}
            {(() => {
              const colors = getPlaybookColors('field');
              return (
                <div 
                  className="p-4 rounded-lg border bg-card hover:shadow-sm transition-all duration-200 cursor-pointer group"
                  style={{ borderColor: `${colors.hex}40` }}
                  onClick={() => router.push(`/${accountSlug}/engineering/field`)}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-md" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="map-pin" className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-foreground">AI Field Engineer</h3>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Projects</span>
                      <span className="font-medium">8</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Documents</span>
                      <span className="font-medium">47</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Knowledge */}
            {(() => {
              const colors = getPlaybookColors('knowledge');
              return (
                <div 
                  className="p-4 rounded-lg border bg-card hover:shadow-sm transition-all duration-200 cursor-pointer group"
                  style={{ borderColor: `${colors.hex}40` }}
                  onClick={() => router.push(`/${accountSlug}/knowledge`)}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-md" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="book-open" className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-foreground">AI Governed Knowledge</h3>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Documents</span>
                      <span className="font-medium">156</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Queries</span>
                      <span className="font-medium">342</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

      </div>
    </IQPanelView>
  );
};