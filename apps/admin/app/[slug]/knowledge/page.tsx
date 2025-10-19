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
import { useRouter, useParams, usePathname } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { Upload, MessageCircle, Search, BarChart3, Lightbulb } from 'lucide-react';

const KnowledgeInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('knowledge');

  // Mock analytics data
  const analyticsData = {
    summary: {
      totalDocuments: 156,
      aiQueries: 342,
      avgResponseTime: '1.8s',
      knowledgeScore: 92,
    }
  };

  return (
    <IQPanelView
      quickActions={[
        {
          id: 'upload-docs',
          label: 'Upload Documents',
          description: 'Add to knowledge base',
          href: `${prefix}/knowledge/upload`
        },
        {
          id: 'ask-knowledge',
          label: 'Ask Knowledge',
          description: 'Query your knowledge base',
          href: `${prefix}/knowledge/ask`
        },
        {
          id: 'search-docs',
          label: 'Search Documents',
          description: 'Find specific information',
          href: `${prefix}/knowledge/search`
        },
        {
          id: 'view-library',
          label: 'View Library',
          description: 'Browse all documents',
          href: `${prefix}/knowledge/library`
        }
      ]}
    >
      {/* Playbook Sub-Navigation */}
      <PlaybookSubNav
        playbook={{
          name: 'AI Governed Knowledge',
          slug: 'knowledge',
          color: colors.hex
        }}
        tabs={[
          { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
          { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload & manage documents' },
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions' },
        ]}
        baseHref={prefix + '/knowledge'}
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
        onBack={() => router.push(`/${slug}/account`)}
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
              trend={{
                value: '+42% this month',
                direction: 'up',
              }}
            />
            
            <MetricCard
              label="AI Queries"
              value={analyticsData.summary.aiQueries}
              subtext="This month"
              pulse={{ color: 'blue' }}
            />
            
            <MetricCard
              label="Avg Response"
              value={analyticsData.summary.avgResponseTime}
              badge={{
                text: 'Lightning fast',
                color: colors.hex,
              }}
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
              onClick={() => router.push(`${prefix}/knowledge/ask`)}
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
