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
import { FileText, BarChart3, Lightbulb, Activity } from 'lucide-react';

const FieldInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('field');

  // Mock analytics data
  const analyticsData = {
    summary: {
      activeProjects: 8,
      documentsUploaded: 47,
      aiQueriesThisMonth: 124,
      avgResponseTime: '2.3s',
    }
  };

  return (
    <IQPanelView
      quickActions={[
        {
          id: 'upload-docs',
          label: 'Upload Documents',
          description: 'Add field procedures and manuals',
          href: `${prefix}/engineering/field/upload`
        },
        {
          id: 'view-library',
          label: 'View Library',
          description: 'Browse field documentation',
          href: `${prefix}/engineering/field/library`
        },
        {
          id: 'ask-question',
          label: 'Ask Question',
          description: 'Get answers about field operations',
          href: `${prefix}/engineering/field/ask`
        }
      ]}
    >
      {/* Playbook Sub-Navigation */}
      <PlaybookSubNav
        playbook={{
          name: 'AI Field Engineer',
          slug: 'field',
          color: colors.hex
        }}
        tabs={[
          { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
          { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload & manage field documents' },
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions about field operations' }
        ]}
        baseHref={prefix + '/engineering/field'}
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
              label="Active Projects"
              value={analyticsData.summary.activeProjects}
              trend={{
                value: '+15% this month',
                direction: 'up',
              }}
            />
            
            <MetricCard
              label="Documents"
              value={analyticsData.summary.documentsUploaded}
              subtext="In library"
            />
            
            <MetricCard
              label="AI Queries"
              value={analyticsData.summary.aiQueriesThisMonth}
              subtext="This month"
              pulse={{ color: 'green' }}
            />
            
            <MetricCard
              label="Avg Response"
              value={analyticsData.summary.avgResponseTime}
              badge={{
                text: 'Fast & accurate',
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
              icon={FileText}
              iconColor="#2563eb"
              iconBgColor="#dbeafe"
              title="Upload safety procedures"
              description="Keep documentation current"
              onClick={() => router.push(`${prefix}/engineering/field/upload`)}
            />
            
            <RecommendationCard
              icon={Activity}
              iconColor="#059669"
              iconBgColor="#d1fae5"
              title="Review recent Q&A sessions"
              description="Identify training opportunities"
              onClick={() => router.push(`${prefix}/engineering/field/ask`)}
            />
            
            <RecommendationCard
              icon={FileText}
              iconColor="#d97706"
              iconBgColor="#fef3c7"
              title="Optimize common queries"
              description="Improve AI responses"
              onClick={() => router.push(`${prefix}/engineering/field/ask`)}
            />
          </div>
        </SectionCard>

      </div>
    </IQPanelView>
  );
};

export default function FieldIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'field-insights',
      mainComponent: (
        <ErrorBoundary onReset={() => window.location.reload()}>
          <FieldInsightsView />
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
