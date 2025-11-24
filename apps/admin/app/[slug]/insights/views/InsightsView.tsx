/**
 * InsightsView Component
 *
 * General insights dashboard showing AI-powered insights across all playbooks
 */

'use client';

import { IQPanelView, Card } from '@synteraiq/design-system';
import { BarChart3, TrendingUp, Zap, AlertCircle } from 'lucide-react';
import { useRequiredSlug } from '@/src/features/platform/common/providers/SlugContext';
import { useAccountPlaybooks } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import type { Playbook } from '@/src/features/platform/playbooks/hooks/usePlaybooks';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';

export const InsightsView = () => {
  const { slug } = useRequiredSlug();
  const { user } = useAuth();
  const { playbooks, loading } = useAccountPlaybooks(user?.account_id);

  const quickActions = [
    {
      id: 'view-trends',
      label: '📈 View Trends',
      description: 'Analyze trends across all data',
      onClick: () => console.log('View trends'),
    },
    {
      id: 'generate-report',
      label: '📊 Generate Report',
      description: 'Create a comprehensive insights report',
      onClick: () => console.log('Generate report'),
    },
  ];

  return (
    <IQPanelView
      quickActions={quickActions}
      inputPlaceholder="Ask about insights, trends, or analytics across your organization..."
    >
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-semibold">AI Insights Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Comprehensive view of insights across all your AI assistants and workflows
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Active Playbooks</div>
                <div className="text-2xl font-semibold text-foreground mt-1">
                  {loading ? '—' : playbooks?.length || 0}
                </div>
              </div>
              <Zap className="h-8 w-8 text-primary/60" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Total Insights</div>
                <div className="text-2xl font-semibold text-foreground mt-1">—</div>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-500/60" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Trending Up</div>
                <div className="text-2xl font-semibold text-foreground mt-1">—</div>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500/60" />
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">Alerts</div>
                <div className="text-2xl font-semibold text-foreground mt-1">—</div>
              </div>
              <AlertCircle className="h-8 w-8 text-amber-500/60" />
            </div>
          </Card>
        </div>

        {/* Playbook Insights */}
        <div>
          <h3 className="text-base font-semibold mb-3">Insights by Playbook</h3>
          {loading ? (
            <div className="flex items-center justify-center h-32 border border-dashed rounded-lg">
              <div className="text-sm text-muted-foreground">Loading playbooks...</div>
            </div>
          ) : playbooks && playbooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {playbooks.map((playbook: Playbook) => (
                <Card key={playbook.id} className="p-4 hover:bg-muted/20 transition-colors cursor-pointer">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${playbook.color || '#8b5cf6'}15` }}
                    >
                      <span className="text-lg">📊</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{playbook.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Click to view detailed insights
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 border border-dashed rounded-lg">
              <AlertCircle className="h-8 w-8 text-muted-foreground/40 mb-2" />
              <p className="text-sm text-muted-foreground">No playbooks available</p>
            </div>
          )}
        </div>

        {/* Coming Soon Section */}
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 text-primary/60 mx-auto mb-3" />
            <h3 className="text-base font-semibold mb-2">Advanced Analytics Coming Soon</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              We're building powerful analytics and insights features to help you understand trends,
              patterns, and opportunities across your entire organization.
            </p>
          </div>
        </Card>
      </div>
    </IQPanelView>
  );
};
