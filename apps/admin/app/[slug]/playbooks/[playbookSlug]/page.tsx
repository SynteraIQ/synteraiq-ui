'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { IQPanel, IQPanelViewType, getPlaybookColors } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { Sparkles, Zap, TrendingUp } from 'lucide-react';
import { usePlaybookFromRoute } from '@/src/shared/hooks/usePlaybookFromRoute';
import { PlaybookIQPanelView } from './components/PlaybookIQPanelView';

/**
 * Playbook Landing/Dashboard Page
 *
 * URL: /{slug}/playbooks/{playbookSlug}
 *
 * This is a placeholder dashboard that will be enhanced with:
 * - Real-time metrics
 * - Quick actions
 * - Recent activity
 * - Key insights
 */
export default function PlaybookDashboard() {
  const params = useParams();
  const playbookSlug = params?.playbookSlug as string;

  // Get playbook data - no fallback needed, layout handles loading/error
  const { playbook } = usePlaybookFromRoute();

  // If no playbook, layout will handle it - this shouldn't render
  if (!playbook) return null;

  // Get playbook-specific colors for dashboard content
  const colors = getPlaybookColors(playbook.code.toLowerCase());

  const views: IQPanelViewType[] = [
    {
      id: 'dashboard',
      mainComponent: (
        <PlaybookIQPanelView>
          <DashboardContent playbookSlug={playbookSlug} colors={colors} />
        </PlaybookIQPanelView>
      ),
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}

/**
 * Dashboard Content Component
 * Quick actions to navigate to playbook sections
 */
function DashboardContent({ playbookSlug, colors }: { playbookSlug: string; colors: import('@synteraiq/design-system').PlaybookColorScheme }) {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;

  const quickActions = [
    {
      id: 'aop',
      title: 'AOP Upload',
      description: 'Upload and manage Annual Operating Plan data',
      icon: Zap,
      route: `/${slug}/playbooks/${playbookSlug}/aop`,
    },
    {
      id: 'budget',
      title: 'Budget',
      description: 'View and analyze budget allocations',
      icon: TrendingUp,
      route: `/${slug}/playbooks/${playbookSlug}/budget`,
    },
    {
      id: 'projects',
      title: 'Projects',
      description: 'Manage capital projects and proposals',
      icon: Sparkles,
      route: `/${slug}/playbooks/${playbookSlug}/projects`,
    },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">Quick Actions</h2>
        <p className="text-muted-foreground">
          Choose a section to get started
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              onClick={() => router.push(action.route)}
              className="group relative p-6 bg-card border border-border rounded-lg hover:border-primary/50 hover:shadow-md transition-all duration-200 text-left"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
