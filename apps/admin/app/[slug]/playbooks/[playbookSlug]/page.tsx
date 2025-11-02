'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { IQPanel, IQPanelViewType, getPlaybookColors } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/shared/ui/IQPanelWrapper/IQPanelWrapper';
import { Sparkles, Upload, TrendingUp, FolderOpen, FileText, CheckCircle } from 'lucide-react';
import { usePlaybookFromRoute } from '@/src/shared/hooks/usePlaybookFromRoute';
import { PlaybookIQPanelView } from './components/PlaybookIQPanelView';
import { QuickAction } from '@/src/config/iq-quick-actions';

/**
 * Playbook Landing/Dashboard Page
 *
 * URL: /{slug}/playbooks/{playbookSlug}
 *
 * Provides quick actions to navigate to playbook sections
 */
export default function PlaybookDashboard() {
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
      id: 'dashboard',
      mainComponent: (
        <PlaybookIQPanelView
          quickActions={quickActions}
          inputPlaceholder="Ask about budget, projects, proposals, or approvals..."
        >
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
 * Minimal content - quick actions are below chat area
 */
function DashboardContent({ playbookSlug, colors }: { playbookSlug: string; colors: import('@synteraiq/design-system').PlaybookColorScheme }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md px-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <p className="text-muted-foreground">
          Use the quick actions below or the navigation menu above to get started.
        </p>
      </div>
    </div>
  );
}
