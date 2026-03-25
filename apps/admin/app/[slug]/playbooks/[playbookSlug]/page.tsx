'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { IQPanel, IQPanelViewType, getPlaybookColors } from '@synteraiq/design-system';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { Sparkles, Upload, TrendingUp, FolderOpen, FileText, CheckCircle } from 'lucide-react';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { PlaybookIQPanelView } from './components/PlaybookIQPanelView';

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

  useEffect(() => {
    if (playbook?.slug === 'knowledge') {
      router.replace(`/${slug}/knowledge`);
    }
  }, [playbook?.slug, slug, router]);

  // If no playbook, layout will handle it - this shouldn't render
  if (!playbook) return null;

  if (playbook.slug === 'knowledge') {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">Redirecting…</p>
      </div>
    );
  }

  // Get playbook-specific colors for dashboard content
  const colors = getPlaybookColors(playbook.code.toLowerCase());

  const views: IQPanelViewType[] = [
    {
      id: 'ai-insights',
      mainComponent: (
        <PlaybookIQPanelView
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
