'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { IQPanel, IQPanelViewType, getPlaybookColors } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { Sparkles, Upload, TrendingUp, FolderOpen, FileText, CheckCircle } from 'lucide-react';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { PlaybookIQPanelView } from './components/PlaybookIQPanelView';
import { QuickAction } from '@/src/features/platform/chat/config/iq-quick-actions';

/**
 * AI Insights Page
 *
 * URL: /{slug}/playbooks/{playbookSlug}
 *
 * Provides AI-powered insights, analytics, and quick actions
 * to navigate to playbook sections
 */
export default function PlaybookAIInsights() {
  const params = useParams();
  const router = useRouter();
  const playbookSlug = params?.playbookSlug as string;
  const slug = params?.slug as string;

  // Get playbook data - no fallback needed, layout handles loading/error
  const { playbook } = usePlaybookFromRoute();

  // If no playbook, layout will handle it - this shouldn't render
  if (!playbook) return null;

  // Get playbook-specific colors for dashboard content
  const colors = getPlaybookColors(playbook.code.toLowerCase());

  // Define quick actions for playbook sections with icons
  const quickActions: QuickAction[] = [
    {
      id: 'aop',
      label: 'Upload AOP',
      icon: 'Upload',
      description: 'Upload and manage Annual Operating Plan data',
      category: 'create',
      onClick: () => router.push(`/${slug}/playbooks/${playbookSlug}/aop`),
    },
    {
      id: 'budget',
      label: 'View Budget',
      icon: 'TrendingUp',
      description: 'View and analyze budget allocations',
      category: 'view',
      onClick: () => router.push(`/${slug}/playbooks/${playbookSlug}/budget`),
    },
    {
      id: 'projects',
      label: 'Manage Projects',
      icon: 'FolderOpen',
      description: 'Manage capital projects and proposals',
      category: 'view',
      onClick: () => router.push(`/${slug}/playbooks/${playbookSlug}/projects`),
    },
    {
      id: 'proposals',
      label: 'View Proposals',
      icon: 'FileText',
      description: 'Browse and manage proposals',
      category: 'view',
      onClick: () => router.push(`/${slug}/playbooks/${playbookSlug}/proposals`),
    },
    {
      id: 'proposals-table',
      label: 'Proposals Table',
      icon: 'FileText',
      description: 'View proposals in table format',
      category: 'view',
      userPrompt: 'show me proposals table',
    },
    {
      id: 'approvals',
      label: 'View Approvals',
      icon: 'CheckCircle',
      description: 'Review and process approvals',
      category: 'workflow',
      onClick: () => router.push(`/${slug}/playbooks/${playbookSlug}/approvals`),
    },
  ];

  const views: IQPanelViewType[] = [
    {
      id: 'ai-insights',
      mainComponent: (
        <PlaybookIQPanelView
          quickActions={quickActions}
          inputPlaceholder="Ask for insights on budget, trends, anomalies, or recommendations..."
        >
          <AIInsightsContent playbookSlug={playbookSlug} colors={colors} />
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
 * AI Insights Content Component
 * Displays AI-powered insights and analytics
 */
function AIInsightsContent({ playbookSlug, colors }: { playbookSlug: string; colors: import('@synteraiq/design-system').PlaybookColorScheme }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md px-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-xl font-semibold mb-2">AI Insights</h2>
        <p className="text-muted-foreground">
          Use the quick actions below to navigate to specific sections, or ask the AI for insights and analysis.
        </p>
      </div>
    </div>
  );
}
