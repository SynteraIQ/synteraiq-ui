'use client';

import {
  IQPanel,
  IQPanelView,
  IQPanelViewType,
  getPlaybookColors,
  PlaybookSubNav,
  MetricCard,
  ErrorBoundary,
  linearTokens,
} from '@synteraiq/design-system';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { IQPanelWrapper } from '@/src/ui/IQPanelWrapper/IQPanelWrapper';
import { PlaybookBadge } from '@/src/ui/PlaybookBadge/PlaybookBadge';
import { useFetchPlaybookByCode } from '@/src/hooks/useFetchPlaybookByCode';
import { CheckCircle, FileText, BarChart3, Lightbulb, TrendingUp } from 'lucide-react';

const CapExInsightsView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const slug = params?.slug as string;
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;
  const prefix = workspaceSlug ? `/${slug}/workspaces/${workspaceSlug}` : `/${slug}`;
  const colors = getPlaybookColors('capex');

  // Fetch CapEx playbook to get ID and version
  const { data: capexPlaybook } = useFetchPlaybookByCode('CAPEX');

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

  // Status colors (hex values for badges)
  const statusColors = {
    approved: '#10b981', // emerald-500
    pending: '#3b82f6',  // blue-500
    draft: '#6b7280',    // gray-500
    rejected: '#ef4444', // red-500
    hold: '#f59e0b',     // amber-500
  };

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
          { id: 'ask', label: 'Ask', route: '/ask', description: 'Ask questions about CapEx' },
          { id: 'workflow', label: 'Workflow', route: '/workflow', description: 'Manage workflow' }

        ]}
        baseHref={prefix + '/finance/capex'}
        currentPath={pathname}
        onNavigate={(path) => router.push(path)}
      />

      {/* Playbook Badge - Shows which playbook instance is active */}
      {capexPlaybook && (
        <PlaybookBadge
          playbookName={capexPlaybook.name}
          playbookVersion={capexPlaybook.version}
          playbookId={capexPlaybook.id}
          playbookSlug="capex"
          status={capexPlaybook.status as 'active' | 'draft' | 'archived'}
          className="mb-4"
        />
      )}

      <div className="space-y-6">
        {/* Key Metrics */}
        <div>
          <h2 className={linearTokens.insights.section.header}>Key Metrics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
      </div>

      {/* Proposal Status Breakdown */}
      <div>
        <h2 className={linearTokens.insights.section.header}>Proposal Status</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <MetricCard
            label="Approved"
            value={analyticsData.proposals.approved}
            badge={{
              text: 'Approved',
              color: statusColors.approved,
            }}
          />

          <MetricCard
            label="Pending"
            value={analyticsData.proposals.pending}
            badge={{
              text: 'Pending',
              color: statusColors.pending,
            }}
          />

          <MetricCard
            label="Draft"
            value={analyticsData.proposals.draft}
            badge={{
              text: 'Draft',
              color: statusColors.draft,
            }}
          />

          <MetricCard
            label="On Hold"
            value={analyticsData.proposals.hold}
            badge={{
              text: 'Hold',
              color: statusColors.hold,
            }}
          />
        </div>
      </div>

      {/* AI Recommendations */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className={linearTokens.insights.section.header}>AI Recommendations</h2>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Lightbulb className="h-3 w-3" />
            Powered by AI
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* High Priority - Pending Approvals */}
          <div
            onClick={() => router.push(`${prefix}/finance/capex/approvals`)}
            className="group relative p-4 rounded-lg border border-amber-200 bg-gradient-to-br from-amber-50/50 to-orange-50/30 hover:shadow-md hover:border-amber-300 transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CheckCircle className="h-4 w-4 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-semibold text-foreground">Review {analyticsData.summary.pendingApprovals} pending approvals</h3>
                  <span className="px-1.5 py-0.5 text-[10px] font-medium bg-amber-100 text-amber-700 rounded">URGENT</span>
                </div>
                <p className="text-xs text-muted-foreground">Time-sensitive decisions required</p>
                <div className="mt-2 text-xs text-amber-600 font-medium group-hover:translate-x-1 transition-transform">
                  Review now →
                </div>
              </div>
            </div>
          </div>

          {/* Medium Priority - Budget Upload */}
          <div
            onClick={() => router.push(`${prefix}/finance/capex/aop`)}
            className="group relative p-4 rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50/50 to-cyan-50/30 hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileText className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-semibold text-foreground">Upload Q4 budget forecast</h3>
                </div>
                <p className="text-xs text-muted-foreground">AOP update recommended for accurate planning</p>
                <div className="mt-2 text-xs text-blue-600 font-medium group-hover:translate-x-1 transition-transform">
                  Upload now →
                </div>
              </div>
            </div>
          </div>

          {/* Opportunity - ROI Projects */}
          <div
            onClick={() => router.push(`${prefix}/finance/capex/projects`)}
            className="group relative p-4 rounded-lg border border-emerald-200 bg-gradient-to-br from-emerald-50/50 to-green-50/30 hover:shadow-md hover:border-emerald-300 transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-semibold text-foreground">Optimize high-ROI projects</h3>
                  <span className="px-1.5 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-700 rounded">OPPORTUNITY</span>
                </div>
                <p className="text-xs text-muted-foreground">3 projects with 140%+ ROI potential</p>
                <div className="mt-2 text-xs text-emerald-600 font-medium group-hover:translate-x-1 transition-transform">
                  View insights →
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

    </IQPanelView>
  );
};

export default function CapExIQPage() {
  const views: IQPanelViewType[] = [
    {
      id: 'capex-insights',
      mainComponent: (
        <ErrorBoundary onReset={() => window.location.reload()}>
          <CapExInsightsView />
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
