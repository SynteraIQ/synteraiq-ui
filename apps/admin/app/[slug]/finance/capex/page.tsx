'use client';

import { 
  IQPanel, 
  IQPanelView, 
  IQPanelViewType, 
  getPlaybookColors, 
  PlaybookSubNav,
  MetricCard,
  WorkflowCard,
  SectionCard,
  RecommendationCard,
  playbookTokens,
  getStatusStyle,
} from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { DollarSign, CheckCircle, FolderKanban, FileText, BarChart3, Lightbulb } from 'lucide-react';

const CapExInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/account/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  // Mock analytics data
  const analyticsData = {
    summary: {
      totalSpent: '₹127.5Cr',
      totalBudget: '₹150Cr',
      utilization: 85,
      avgROI: 142,
      activeProposals: 12,
      pendingApprovals: 3,
    },
    proposals: {
      draft: 4,
      pending: 5,
      approved: 15,
      rejected: 2,
      hold: 1,
    },
    approvals: {
      pending: 3,
      approved: 8,
      rejected: 1,
    }
  };

  // Get status styles for consistent colors
  const approvedStyle = getStatusStyle('approved');
  const pendingStyle = getStatusStyle('pending');
  const draftStyle = getStatusStyle('draft');
  const rejectedStyle = getStatusStyle('rejected');
  const holdStyle = getStatusStyle('hold');

  return (
    <IQPanelView
      quickActions={[
        {
          id: 'create-proposal',
          label: 'Create Proposal',
          description: 'Start a new capital expenditure proposal',
          href: `${prefix}/finance/capex/proposals?view=create-proposal`
        },
        {
          id: 'pending-approvals',
          label: 'Pending Approvals',
          description: 'Review proposals awaiting approval',
          href: `${prefix}/finance/capex/approvals`
        },
        {
          id: 'view-projects',
          label: 'View Projects',
          description: 'Track capital investment projects',
          href: `${prefix}/finance/capex/projects`
        },
        {
          id: 'upload-aop',
          label: 'Upload AOP',
          description: 'Upload annual operating plan',
          href: `${prefix}/finance/capex/aop`
        }
      ]}
    >
      {/* Playbook Sub-Navigation */}
      <PlaybookSubNav
        playbook={{
          name: 'AI CapEx Assistant',
          slug: 'capex',
          color: colors.hex
        }}
        tabs={[
          { id: 'insights', label: 'AI Insights', route: '', description: 'Analytics dashboard' },
          { id: 'aop', label: 'AOP Upload', route: '/aop', description: 'Upload annual operating plan' },
          { id: 'projects', label: 'Projects', route: '/projects', description: 'Track projects' },
          { id: 'proposals', label: 'Proposals', route: '/proposals', description: 'Manage proposals' },
          { id: 'approvals', label: 'Approvals', route: '/approvals', description: 'Review approvals' },
          { id: 'upload', label: 'Upload', route: '/upload', description: 'Upload & manage CapEx documents' },
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions about CapEx' }
        ]}
        baseHref={prefix + '/finance/capex'}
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
              label="Total Spent"
              value={analyticsData.summary.totalSpent}
              subtext={`of ${analyticsData.summary.totalBudget} budget`}
              progress={{
                value: analyticsData.summary.utilization,
                color: colors.hex,
              }}
            />
            
            <MetricCard
              label="Utilization"
              value={`${analyticsData.summary.utilization}%`}
              badge={{
                text: 'On track',
                color: colors.hex,
              }}
            />
            
            <MetricCard
              label="Avg ROI"
              value={`${analyticsData.summary.avgROI}%`}
              trend={{
                value: '+12% YoY',
                direction: 'up',
              }}
            />
            
            <MetricCard
              label="Active Proposals"
              value={analyticsData.summary.activeProposals}
              subtext={`${analyticsData.summary.pendingApprovals} pending`}
              pulse={analyticsData.summary.pendingApprovals > 0 ? { color: 'amber' } : undefined}
            />
          </div>
        </SectionCard>

        {/* Proposal Status Breakdown */}
        <SectionCard
          title="Proposal Status"
          icon={FileText}
          iconColor={colors.hex}
          borderColor={colors.hex}
        >
          <div className={playbookTokens.grids.metrics}>
            <div className={`p-3 rounded-lg border ${approvedStyle.border} ${approvedStyle.gradient} hover:shadow-md transition-all duration-300`}>
              <p className={`${playbookTokens.typography.metricLabel} ${approvedStyle.text}`}>Approved</p>
              <p className={`${playbookTokens.typography.metricValue} ${approvedStyle.text}`}>{analyticsData.proposals.approved}</p>
              <span 
                className={`${playbookTokens.badges.status} ${approvedStyle.bg} ${approvedStyle.text} ${approvedStyle.border} mt-2 inline-block`}
              >
                ✓ Approved
              </span>
            </div>
            
            <div className={`p-3 rounded-lg border ${pendingStyle.border} ${pendingStyle.gradient} hover:shadow-md transition-all duration-300`}>
              <p className={`${playbookTokens.typography.metricLabel} ${pendingStyle.text}`}>Pending</p>
              <p className={`${playbookTokens.typography.metricValue} ${pendingStyle.text}`}>{analyticsData.proposals.pending}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`${playbookTokens.badges.status} ${pendingStyle.bg} ${pendingStyle.text} ${pendingStyle.border}`}>
                  ⏳ Pending
                </span>
                <span className={playbookTokens.badges.pulseBlue} />
              </div>
            </div>
            
            <div className={`p-3 rounded-lg border ${draftStyle.border} ${draftStyle.gradient} hover:shadow-md transition-all duration-300`}>
              <p className={`${playbookTokens.typography.metricLabel} ${draftStyle.text}`}>Draft</p>
              <p className={`${playbookTokens.typography.metricValue} ${draftStyle.text}`}>{analyticsData.proposals.draft}</p>
              <span 
                className={`${playbookTokens.badges.status} ${draftStyle.bg} ${draftStyle.text} ${draftStyle.border} mt-2 inline-block`}
              >
                📝 Draft
              </span>
            </div>
            
            <div className={`p-3 rounded-lg border ${holdStyle.border} ${holdStyle.gradient} hover:shadow-md transition-all duration-300`}>
              <p className={`${playbookTokens.typography.metricLabel} ${holdStyle.text}`}>On Hold</p>
              <p className={`${playbookTokens.typography.metricValue} ${holdStyle.text}`}>{analyticsData.proposals.hold}</p>
              <span 
                className={`${playbookTokens.badges.status} ${holdStyle.bg} ${holdStyle.text} ${holdStyle.border} mt-2 inline-block`}
              >
                ⏸️ Hold
              </span>
            </div>
          </div>
        </SectionCard>

        {/* Workflow Insights */}
        <SectionCard
          title="Workflow Insights"
          icon={BarChart3}
          iconColor="#64748b"
          borderColor="#64748b"
        >
          <div className={playbookTokens.grids.workflow}>
            <WorkflowCard
              icon={DollarSign}
              iconColor={colors.hex}
              title="AOP Upload"
              value="₹150Cr"
              subtitle="Annual budget"
              onClick={() => router.push(`${prefix}/finance/capex/aop`)}
            />
            
            <WorkflowCard
              icon={FolderKanban}
              iconColor={colors.hex}
              title="Projects"
              value={24}
              subtitle="Active projects"
              onClick={() => router.push(`${prefix}/finance/capex/projects`)}
            />
            
            <WorkflowCard
              icon={FileText}
              iconColor={colors.hex}
              title="Proposals"
              value={analyticsData.summary.activeProposals}
              subtitle="In pipeline"
              onClick={() => router.push(`${prefix}/finance/capex/proposals`)}
            />
            
            <WorkflowCard
              icon={CheckCircle}
              iconColor={colors.hex}
              title="Approvals"
              value={analyticsData.summary.pendingApprovals}
              subtitle="Awaiting review"
              onClick={() => router.push(`${prefix}/finance/capex/approvals`)}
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
              icon={CheckCircle}
              iconColor="#059669"
              iconBgColor="#d1fae5"
              title={`Review ${analyticsData.summary.pendingApprovals} pending approvals`}
              description="Time-sensitive decisions required"
              onClick={() => router.push(`${prefix}/finance/capex/approvals`)}
            />
            
            <RecommendationCard
              icon={FileText}
              iconColor="#2563eb"
              iconBgColor="#dbeafe"
              title="Upload Q4 budget forecast"
              description="AOP update recommended"
              onClick={() => router.push(`${prefix}/finance/capex/aop`)}
            />
            
            <RecommendationCard
              icon={FolderKanban}
              iconColor="#d97706"
              iconBgColor="#fef3c7"
              title="Optimize high-ROI projects"
              description="3 opportunities identified"
              onClick={() => router.push(`${prefix}/finance/capex/projects`)}
            />
          </div>
        </SectionCard>

      </div>
    </IQPanelView>
  );
};

export default function CapExIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'capex-insights',
      mainComponent: <CapExInsightsView />,
    },
  ];

  return (
    <IQPanelWrapper>
      <IQPanel views={views} />
    </IQPanelWrapper>
  );
}
