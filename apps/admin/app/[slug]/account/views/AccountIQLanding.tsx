'use client';

import React from 'react';
import { Card, IQPanelView, PlaybookIcon, getPlaybookColors } from '@synteraiq/design-system';
import { useAuth } from '@/src/providers/AuthContext';
import { useRouter } from 'next/navigation';
import { Users, TrendingUp, Zap, ArrowUpRight, BarChart3, Lightbulb } from 'lucide-react';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const { user } = useAuth();
  const router = useRouter();


  return (
    <IQPanelView 
      inputPlaceholder="Ask about account management, users, permissions, or settings..."
      quickActions={[
        {
          id: 'create-bu',
          label: 'Create Business Unit',
          description: 'Set up a new business unit',
          href: `/${accountSlug}/account/workspaces?action=create`
        },
        {
          id: 'invite-user',
          label: 'Invite User',
          description: 'Add a new team member',
          href: `/${accountSlug}/account/users?action=invite`
        },
        {
          id: 'create-role',
          label: 'Create Role',
          description: 'Define a new role',
          href: `/${accountSlug}/account/roles?action=create`
        },
        {
          id: 'view-playbooks',
          label: 'View Playbooks',
          description: 'Explore AI assistants',
          userPrompt: 'Show me all available playbooks and their features'
        }
      ]}
    >
      {/* Dashboard Content */}
      <div className="px-4 py-3 space-y-5 max-w-7xl mx-auto">
        
        {/* Welcome Section with AI Insights */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back, {user?.first_name || 'User'}!
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Here's what's happening with your account today
            </p>
          </div>
    
        </div>

        {/* AI Insights */}
        <Card className="p-4 border-l-4 border-l-slate-500">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/50">
              <BarChart3 className="h-4 w-4 text-slate-600 dark:text-slate-400" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">AI Insights</h3>
          </div>
          
          <div className="grid gap-3 grid-cols-1 md:grid-cols-3">
            {/* CapEx Insights */}
            {(() => {
              const colors = getPlaybookColors('capex');
              return (
                <Card 
                  className="p-4 border-l-4 cursor-pointer hover:shadow-md transition-all" 
                  style={{ borderLeftColor: colors.hex }}
                  onClick={() => router.push(`/${accountSlug}/finance/capex`)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="trending-up" className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">AI CapEx Assistant</h3>
                  </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Active Proposals</span>
                  <span className="text-sm font-semibold text-foreground">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Pending Approvals</span>
                  <span className="text-sm font-semibold text-foreground">3</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">This Month</span>
                  <span className="text-xs font-medium flex items-center gap-1" style={{ color: colors.hex }}>
                    <TrendingUp className="h-3 w-3" />
                    +23%
                  </span>
                </div>
              </div>
                </Card>
              );
            })()}

            {/* Field Insights */}
            {(() => {
              const colors = getPlaybookColors('field');
              return (
                <Card 
                  className="p-4 border-l-4 cursor-pointer hover:shadow-md transition-all" 
                  style={{ borderLeftColor: colors.hex }}
                  onClick={() => router.push(`/${accountSlug}/engineering/field`)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="map-pin" className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">AI Field Engineer</h3>
                  </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Active Projects</span>
                  <span className="text-sm font-semibold text-foreground">8</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Documents Uploaded</span>
                  <span className="text-sm font-semibold text-foreground">47</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">This Month</span>
                  <span className="text-xs font-medium flex items-center gap-1" style={{ color: colors.hex }}>
                    <TrendingUp className="h-3 w-3" />
                    +15%
                  </span>
                </div>
              </div>
                </Card>
              );
            })()}

            {/* Knowledge Insights */}
            {(() => {
              const colors = getPlaybookColors('knowledge');
              return (
                <Card 
                  className="p-4 border-l-4 cursor-pointer hover:shadow-md transition-all" 
                  style={{ borderLeftColor: colors.hex }}
                  onClick={() => router.push(`/${accountSlug}/knowledge`)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 rounded" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="book-open" className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">AI Governed Knowledge</h3>
                  </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Total Documents</span>
                  <span className="text-sm font-semibold text-foreground">156</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">AI Queries</span>
                  <span className="text-sm font-semibold text-foreground">342</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">This Month</span>
                  <span className="text-xs font-medium flex items-center gap-1" style={{ color: colors.hex }}>
                    <TrendingUp className="h-3 w-3" />
                    +42%
                  </span>
                </div>
              </div>
                </Card>
              );
            })()}
          </div>
        </Card>

        {/* AI Recommendations */}
          <Card className="p-4 bg-gradient-to-br from-purple-50/50 to-blue-50/50 dark:from-purple-950/20 dark:to-blue-950/20 border-l-4 border-l-purple-500">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/50">
                <Lightbulb className="h-4 w-4 text-purple-600" />
              </div>
              <h3 className="text-sm font-semibold text-foreground">AI Recommendations</h3>
            </div>
            <div className="grid gap-3 grid-cols-1 md:grid-cols-3">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
                <div className="p-1.5 rounded bg-emerald-100 dark:bg-emerald-900/50">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground">Review pending CapEx proposals</p>
                  <p className="text-xs text-muted-foreground mt-0.5">3 proposals awaiting review</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
                <div className="p-1.5 rounded bg-blue-100 dark:bg-blue-900/50">
                  <Users className="h-3.5 w-3.5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground">Invite team members</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Set up your organization</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              
              <div className="flex items-start gap-3 p-3 rounded-lg bg-background/80 hover:bg-background transition-colors cursor-pointer">
                <div className="p-1.5 rounded bg-amber-100 dark:bg-amber-900/50">
                  <Zap className="h-3.5 w-3.5 text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground">Configure Business Units</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Organize your company structure</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </div>
          </Card>

      </div>
    </IQPanelView>
  );
};