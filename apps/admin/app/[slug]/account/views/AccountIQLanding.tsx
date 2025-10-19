'use client';

import React from 'react';
import { Card, IQPanelView, PlaybookIcon, getPlaybookColors, playbookTokens, getStatusStyle, SectionCard, MetricCard } from '@synteraiq/design-system';
import { useAuth } from '@/src/providers/AuthContext';
import { useRouter } from 'next/navigation';
import { usePermissions } from '@/src/features/compliance/hooks/use-permissions';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { Users, TrendingUp, Zap, ArrowUpRight, BarChart3, Lightbulb, FileText, CheckCircle, Clock } from 'lucide-react';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const { user } = useAuth();
  const router = useRouter();
  const { hasPermissions } = usePermissions();

  // Get status styles for consistent colors
  const approvedStyle = getStatusStyle('approved');
  const pendingStyle = getStatusStyle('pending');
  const progressStyle = getStatusStyle('in_progress');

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
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Welcome back, {user?.first_name || 'User'}! 👋
          </h1>
          <p className="text-base text-muted-foreground mt-2">
            Here's what's happening across your playbooks today
          </p>
        </div>

        {/* Account-wide Activity Overview */}
        <SectionCard
          title="Activity Overview"
          icon={BarChart3}
          iconColor="#64748b"
          borderColor="#64748b"
        >
          <div className={playbookTokens.grids.metrics}>
            <div className={`p-3 rounded-lg border ${approvedStyle.border} ${approvedStyle.gradient} hover:shadow-md transition-all duration-300`}>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className={`h-4 w-4 ${approvedStyle.icon}`} />
                <p className={`${playbookTokens.typography.metricLabel} ${approvedStyle.text}`}>Completed</p>
              </div>
              <p className={`${playbookTokens.typography.metricValue} ${approvedStyle.text}`}>23</p>
              <p className={`${playbookTokens.typography.metricSubtext} ${approvedStyle.text} mt-1`}>This month</p>
            </div>
            
            <div className={`p-3 rounded-lg border ${pendingStyle.border} ${pendingStyle.gradient} hover:shadow-md transition-all duration-300`}>
              <div className="flex items-center gap-2 mb-2">
                <Clock className={`h-4 w-4 ${pendingStyle.icon}`} />
                <p className={`${playbookTokens.typography.metricLabel} ${pendingStyle.text}`}>Pending</p>
                <span className={playbookTokens.badges.pulseBlue} />
              </div>
              <p className={`${playbookTokens.typography.metricValue} ${pendingStyle.text}`}>8</p>
              <p className={`${playbookTokens.typography.metricSubtext} ${pendingStyle.text} mt-1`}>Needs attention</p>
            </div>
            
            <div className={`p-3 rounded-lg border ${progressStyle.border} ${progressStyle.gradient} hover:shadow-md transition-all duration-300`}>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className={`h-4 w-4 ${progressStyle.icon}`} />
                <p className={`${playbookTokens.typography.metricLabel} ${progressStyle.text}`}>In Progress</p>
              </div>
              <p className={`${playbookTokens.typography.metricValue} ${progressStyle.text}`}>15</p>
              <p className={`${playbookTokens.typography.metricSubtext} ${progressStyle.text} mt-1`}>Active items</p>
            </div>
            
            <div className="p-3 rounded-lg border border-border/30 bg-gradient-to-br from-background to-muted/20 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-4 w-4 text-primary" />
                <p className={`${playbookTokens.typography.metricLabel} text-primary`}>Team Size</p>
              </div>
              <p className={`${playbookTokens.typography.metricValue} text-primary`}>42</p>
              <p className={`${playbookTokens.typography.metricSubtext} text-muted-foreground mt-1`}>Active users</p>
            </div>
          </div>
        </SectionCard>

        {/* Playbook Insights */}
        <SectionCard
          title="Your Playbooks"
          icon={Lightbulb}
          iconColor="#6366f1"
          borderColor="#6366f1"
        >
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            {/* CapEx Insights */}
            {(() => {
              const colors = getPlaybookColors('capex');
              return (
                <div 
                  className="p-4 rounded-xl border border-border/30 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group relative overflow-hidden"
                  style={{ borderLeftWidth: '4px', borderLeftColor: colors.hex }}
                  onClick={() => router.push(`/${accountSlug}/finance/capex`)}
                >
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 rounded-lg" style={{ backgroundColor: `${colors.hex}20` }}>
                        <span style={{ color: colors.hex }}>
                          <PlaybookIcon name="trending-up" className="h-5 w-5" />
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-foreground">AI CapEx Assistant</h3>
                      <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                    </div>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Active Proposals</span>
                        <span className="text-lg font-bold" style={{ color: colors.hex }}>12</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Pending Approvals</span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-foreground">3</span>
                          <span className={playbookTokens.badges.pulseBlue} />
                        </div>
                      </div>
                      <div className="pt-2 border-t border-border/30">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">This Month</span>
                          <span className="text-sm font-semibold flex items-center gap-1 text-emerald-600">
                            <TrendingUp className="h-3.5 w-3.5" />
                            +23%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Field Insights */}
            {(() => {
              const colors = getPlaybookColors('field');
              return (
                <div 
                  className="p-4 rounded-xl border border-border/30 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group relative overflow-hidden"
                  style={{ borderLeftWidth: '4px', borderLeftColor: colors.hex }}
                  onClick={() => router.push(`/${accountSlug}/engineering/field`)}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 rounded-lg" style={{ backgroundColor: `${colors.hex}20` }}>
                        <span style={{ color: colors.hex }}>
                          <PlaybookIcon name="map-pin" className="h-5 w-5" />
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-foreground">AI Field Engineer</h3>
                      <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                    </div>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Active Projects</span>
                        <span className="text-lg font-bold" style={{ color: colors.hex }}>8</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Documents</span>
                        <span className="text-lg font-bold text-foreground">47</span>
                      </div>
                      <div className="pt-2 border-t border-border/30">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">This Month</span>
                          <span className="text-sm font-semibold flex items-center gap-1 text-emerald-600">
                            <TrendingUp className="h-3.5 w-3.5" />
                            +15%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Knowledge Insights */}
            {(() => {
              const colors = getPlaybookColors('knowledge');
              return (
                <div 
                  className="p-4 rounded-xl border border-border/30 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group relative overflow-hidden"
                  style={{ borderLeftWidth: '4px', borderLeftColor: colors.hex }}
                  onClick={() => router.push(`/${accountSlug}/knowledge`)}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 rounded-lg" style={{ backgroundColor: `${colors.hex}20` }}>
                        <span style={{ color: colors.hex }}>
                          <PlaybookIcon name="book-open" className="h-5 w-5" />
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-foreground">AI Governed Knowledge</h3>
                      <ArrowUpRight className="ml-auto h-4 w-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                    </div>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Total Documents</span>
                        <span className="text-lg font-bold" style={{ color: colors.hex }}>156</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">AI Queries</span>
                        <span className="text-lg font-bold text-foreground">342</span>
                      </div>
                      <div className="pt-2 border-t border-border/30">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">This Month</span>
                          <span className="text-sm font-semibold flex items-center gap-1 text-emerald-600">
                            <TrendingUp className="h-3.5 w-3.5" />
                            +42%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </SectionCard>

      </div>
    </IQPanelView>
  );
};