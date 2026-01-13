'use client';

import { 
  IQPanel, 
  IQPanelView, 
  IQPanelViewType, 
  getPlaybookColors, 
  PlaybookSubNav,
  MetricCard,
  SectionCard,
  RecommendationCard,
  playbookTokens,
  ErrorBoundary,
} from '@synteraiq/design-system';
import { useRouter, usePathname } from 'next/navigation';
import { Upload, MessageCircle, Search, BarChart3, Lightbulb } from 'lucide-react';

const KnowledgeInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const colors = getPlaybookColors('knowledge');

  // Mock analytics data - TODO: Replace with real API calls
  const analyticsData = {
    summary: {
      totalDocuments: 0,
      aiQueries: 0,
      avgResponseTime: '0s',
      knowledgeScore: 0,
    }
  };

  return (
    <IQPanelView>
      {/* Playbook Sub-Navigation */}
      <PlaybookSubNav
        playbook={{
          name: 'Knowledge Assistant',
          slug: 'knowledge',
          color: colors.hex
        }}
        tabs={[
          { id: 'insights', label: 'Knowledge Base', route: '', description: 'View all documents' },
          { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload & manage documents' },
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions' },
        ]}
        baseHref="/knowledge"
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
      />

      <div className={`${playbookTokens.spacing.page.padding} ${playbookTokens.spacing.page.gap} ${playbookTokens.spacing.page.maxWidth}`}>
        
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
              value={analyticsData.summary.totalDocuments}
            />
            
            <MetricCard
              label="AI Queries"
              value={analyticsData.summary.aiQueries}
              subtext="This month"
            />
            
            <MetricCard
              label="Avg Response"
              value={analyticsData.summary.avgResponseTime}
            />
            
            <MetricCard
              label="Knowledge Score"
              value={`${analyticsData.summary.knowledgeScore}%`}
              progress={{
                value: analyticsData.summary.knowledgeScore,
                color: colors.hex,
              }}
            />
          </div>
        </SectionCard>

        {/* AI Recommendations */}
        <SectionCard
          title="Quick Actions"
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
              title="Upload Documents"
              description="Add knowledge to your workspace"
              onClick={() => router.push('/knowledge/upload')}
            />
            
            <RecommendationCard
              icon={MessageCircle}
              iconColor="#059669"
              iconBgColor="#d1fae5"
              title="Ask Questions"
              description="Query your knowledge base"
              onClick={() => router.push('/knowledge/ask')}
            />
            
            <RecommendationCard
              icon={Search}
              iconColor="#d97706"
              iconBgColor="#fef3c7"
              title="Browse Knowledge"
              description="Explore your documents"
              onClick={() => router.push('/knowledge')}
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
    <IQPanel views={views} />
  );
}

