'use client';

import React from 'react';
import { useParams } from 'next/navigation';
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
 * Empty placeholder - users should navigate to specific sections via submenu
 */
function DashboardContent({ playbookSlug, colors }: { playbookSlug: string; colors: import('@synteraiq/design-system').PlaybookColorScheme }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md px-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <p className="text-muted-foreground">
          Please use the navigation menu above to access different sections.
        </p>
      </div>
    </div>
  );
}
