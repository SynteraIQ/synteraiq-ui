'use client';

import { 
  IQPanel, 
  IQPanelView, 
  IQPanelViewType, 
  getPlaybookColors, 
  MetricCard,
  SectionCard,
  RecommendationCard,
  playbookTokens,
  ErrorBoundary,
} from '@synteraiq/design-system';
import { useParams, useRouter } from 'next/navigation';
import { IQPanelWrapper } from '@/src/features/platform/chat/ui/IQPanelWrapper/IQPanelWrapper';
import { KnowledgePlaybookSubNav } from '@/src/features/platform/knowledge/ui/KnowledgePlaybookSubNav/KnowledgePlaybookSubNav';
import { useFetchKnowledgeInsights } from '@/src/features/platform/knowledge/api/useFetchKnowledgeInsights';
import { Upload, MessageCircle, Search, BarChart3, Lightbulb } from 'lucide-react';

const INSIGHTS_DAYS = 30;

function formatAvgResponse(ms: number | null | undefined): string {
  if (ms == null || Number.isNaN(ms)) return '—';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

const KnowledgeInsightsView = () => {
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('knowledge');

  const { data, isLoading, isError } = useFetchKnowledgeInsights(INSIGHTS_DAYS);

  const totalDocuments = data?.total_documents ?? (isLoading ? '…' : '—');
  const aiQueries = data?.ai_queries ?? (isLoading ? '…' : '—');
  const avgResponse = isLoading ? '…' : formatAvgResponse(data?.avg_response_time_ms ?? null);
  const knowledgeScore = data?.knowledge_score;
  const scoreLabel =
    knowledgeScore != null ? `${knowledgeScore}%` : isLoading ? '…' : '—';
  const scoreProgress =
    knowledgeScore != null
      ? { value: knowledgeScore, color: colors.hex }
      : undefined;

  return (
    <IQPanelView>
      <KnowledgePlaybookSubNav />

      <div className={`${playbookTokens.spacing.page.padding} ${playbookTokens.spacing.page.gap} ${playbookTokens.spacing.page.maxWidth}`}>
        
        {isError && (
          <p className="text-sm text-muted-foreground">
            Could not load analytics. Metrics below may be incomplete.
          </p>
        )}

        {/* Key Metrics */}
        <SectionCard
          title="Key Metrics"
          icon={BarChart3}
          iconColor={colors.hex}
          borderColor={colors.hex}
        >
          <div className={playbookTokens.grids.metrics}>
            <MetricCard
              label="Total Documents"
              value={totalDocuments}
              subtext="In current workspace or account"
            />
            
            <MetricCard
              label="AI Queries"
              value={aiQueries}
              subtext={`Recorded Q&A (${INSIGHTS_DAYS} days)`}
              pulse={{ color: 'blue' }}
            />
            
            <MetricCard
              label="Avg Response"
              value={avgResponse}
              subtext="From recorded Q&A latency"
            />
            
            <MetricCard
              label="Knowledge Score"
              value={scoreLabel}
              subtext="Avg answer confidence when available"
              {...(scoreProgress ? { progress: scoreProgress } : {})}
            />
          </div>
        </SectionCard>

        {/* AI Recommendations */}
        <SectionCard
          title="AI Recommendations"
          icon={Lightbulb}
          iconColor="#9333ea"
          borderColor="#9333ea"
          variant="gradient"
          gradientColors={playbookTokens.gradients.aiRecommendations}
        >
          <div className={playbookTokens.grids.recommendations}>
            <RecommendationCard
              icon={Upload}
              iconColor="#2563eb"
              iconBgColor="#dbeafe"
              title="Upload Q4 policy updates"
              description="Keep knowledge base current"
              onClick={() => router.push(`${prefix}/knowledge/upload`)}
            />
            
            <RecommendationCard
              icon={MessageCircle}
              iconColor="#059669"
              iconBgColor="#d1fae5"
              title="Review top queries"
              description="Identify content gaps"
              onClick={() => router.push(`${prefix}/knowledge/ask-v2`)}
            />
            
            <RecommendationCard
              icon={Search}
              iconColor="#d97706"
              iconBgColor="#fef3c7"
              title="Organize document tags"
              description="Improve searchability"
              onClick={() => router.push(`${prefix}/knowledge/upload`)}
            />
          </div>
        </SectionCard>

      </div>
    </IQPanelView>
  );
};

export default function KnowledgePage() {
  const views: IQPanelViewType[] = [
    {
      id: 'knowledge-insights',
      mainComponent: (
        <ErrorBoundary onReset={() => window.location.reload()}>
          <KnowledgeInsightsView />
        </ErrorBoundary>
      ),
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
