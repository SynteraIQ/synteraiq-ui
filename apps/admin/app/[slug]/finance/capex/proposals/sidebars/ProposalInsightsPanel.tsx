'use client';

import {
  Card,
  formatCurrencyDetailed,
  MetricCard,
  ProgressCard,
  cn,
  getStatusStyle,
  playbookTokens,
} from '@synteraiq/design-system';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  PauseCircle,
  XCircle,
} from 'lucide-react';
import { useMemo } from 'react';
import { Proposal } from '@/src/features/proposals/model/types';
import { useProposalIQ } from '@/src/providers/ProposalIQContext';

// Helper function to format currency with ₹ symbol
const formatBudgetAmount = (amount: number): string => {
  return `₹ ${formatCurrencyDetailed(amount)}`;
};

export function ProposalInsightsPanel({ proposals, fiscalYear }: {
  proposals: Proposal[];
  fiscalYear?: string;
}) {
  const { activeFilter, setActiveFilter } = useProposalIQ();

  // Get consistent status styles
  const approvedStyle = getStatusStyle('approved');
  const pendingStyle = getStatusStyle('pending');
  const draftStyle = getStatusStyle('draft');
  const rejectedStyle = getStatusStyle('rejected');
  const holdStyle = getStatusStyle('hold');

  const metrics = useMemo(() => {
    const total = proposals.length;
    const draft = proposals.filter(p => p.status === 'draft').length;
    const pendingApproval = proposals.filter(p => p.status === 'pending_approval').length;
    const approved = proposals.filter(p => p.status === 'approved' || p.is_approved).length;
    const rejected = proposals.filter(p => p.status === 'rejected').length;
    const onHold = proposals.filter(p => p.status === 'on_hold').length;


    // Calculate category metrics
    const budgeted = proposals.filter(p => p.is_budgeted || p.category === 'budgeted').length;
    const unbudgeted = proposals.filter(p => !p.is_budgeted || p.category === 'unbudgeted').length;

    // Calculate priority metrics
    const highPriority = proposals.filter(p => p.priority === 'high').length;
    const mediumPriority = proposals.filter(p => p.priority === 'medium').length;
    const lowPriority = proposals.filter(p => p.priority === 'low').length;


    // Calculate rates
    const approvalRate = total > 0 ? (approved / total) * 100 : 0;
    const completionRate = total > 0 ? ((approved + rejected) / total) * 100 : 0;
    const budgetedRate = total > 0 ? (budgeted / total) * 100 : 0;

    const totalCost = proposals.reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);

    // Calculate proposal-based metrics for comparison
    const budgetRequested = proposals
      .filter(p => p.status === 'pending_approval' || p.status === 'submitted')
      .reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);
    const budgetApproved = proposals
      .filter(p => p.status === 'approved' || p.is_approved)
      .reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);

    return {
      total,
      draft,
      pendingApproval,
      approved,
      rejected,
      onHold,
      budgeted,
      unbudgeted,
      highPriority,
      mediumPriority,
      lowPriority,
      approvalRate,
      completionRate,
      budgetedRate,
      totalCost,
      budgetRequested,
      budgetApproved
    };
  }, [proposals]);

  return (
    <div className="space-y-4">
      {/* Primary Metrics Grid - First Row */}
      <div className="grid grid-cols-1 gap-3">
        <div
          onClick={() => setActiveFilter(null)}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === null && "ring-2 ring-primary rounded-lg"
          )}
        >
          <MetricCard
            title="Total"
            value={metrics.total}
            icon={FileText}
            color="default"
            subtitle="All proposals"
            className="h-full"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        <div
          onClick={() => setActiveFilter(activeFilter === 'draft' ? null : 'draft')}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === 'draft' && "ring-2 ring-primary rounded-lg"
          )}
        >
          <div className={`p-3 rounded-lg border ${draftStyle.border} ${draftStyle.gradient} hover:shadow-md transition-all duration-300 h-full`}>
            <div className="flex items-center gap-2 mb-2">
              <FileText className={`h-4 w-4 ${draftStyle.icon}`} />
              <p className={`${playbookTokens.typography.metricLabel} ${draftStyle.text}`}>Draft</p>
            </div>
            <p className={`${playbookTokens.typography.metricValue} ${draftStyle.text}`}>{metrics.draft}</p>
          </div>
        </div>
        <div
          onClick={() => setActiveFilter(activeFilter === 'pending_approval' ? null : 'pending_approval')}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === 'pending_approval' && "ring-2 ring-primary rounded-lg"
          )}
        >
          <div className={`p-3 rounded-lg border ${pendingStyle.border} ${pendingStyle.gradient} hover:shadow-md transition-all duration-300 h-full`}>
            <div className="flex items-center gap-2 mb-2">
              <Clock className={`h-4 w-4 ${pendingStyle.icon}`} />
              <p className={`${playbookTokens.typography.metricLabel} ${pendingStyle.text}`}>Pending</p>
              <span className={playbookTokens.badges.pulseBlue} />
            </div>
            <p className={`${playbookTokens.typography.metricValue} ${pendingStyle.text}`}>{metrics.pendingApproval}</p>
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid - Second Row */}
      <div className="grid grid-cols-1 gap-3">
        <div
          onClick={() => setActiveFilter(activeFilter === 'approved' ? null : 'approved')}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === 'approved' && "ring-2 ring-primary rounded-lg"
          )}
        >
          <div className={`p-3 rounded-lg border ${approvedStyle.border} ${approvedStyle.gradient} hover:shadow-md transition-all duration-300 h-full`}>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className={`h-4 w-4 ${approvedStyle.icon}`} />
              <p className={`${playbookTokens.typography.metricLabel} ${approvedStyle.text}`}>Approved</p>
            </div>
            <p className={`${playbookTokens.typography.metricValue} ${approvedStyle.text}`}>{metrics.approved}</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        <div
          onClick={() => setActiveFilter(activeFilter === 'rejected' ? null : 'rejected')}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === 'rejected' && "ring-2 ring-primary rounded-lg"
          )}
        >
          <div className={`p-3 rounded-lg border ${rejectedStyle.border} ${rejectedStyle.gradient} hover:shadow-md transition-all duration-300 h-full`}>
            <div className="flex items-center gap-2 mb-2">
              <XCircle className={`h-4 w-4 ${rejectedStyle.icon}`} />
              <p className={`${playbookTokens.typography.metricLabel} ${rejectedStyle.text}`}>Rejected</p>
            </div>
            <p className={`${playbookTokens.typography.metricValue} ${rejectedStyle.text}`}>{metrics.rejected}</p>
          </div>
        </div>
        <div
          onClick={() => setActiveFilter(activeFilter === 'on_hold' ? null : 'on_hold')}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === 'on_hold' && "ring-2 ring-primary rounded-lg"
          )}
        >
          <div className={`p-3 rounded-lg border ${holdStyle.border} ${holdStyle.gradient} hover:shadow-md transition-all duration-300 h-full`}>
            <div className="flex items-center gap-2 mb-2">
              <PauseCircle className={`h-4 w-4 ${holdStyle.icon}`} />
              <p className={`${playbookTokens.typography.metricLabel} ${holdStyle.text}`}>On Hold</p>
            </div>
            <p className={`${playbookTokens.typography.metricValue} ${holdStyle.text}`}>{metrics.onHold}</p>
          </div>
        </div>
      </div>

      {/* Priority Distribution */}
      <ProgressCard
        title="Priority Breakdown"
        icon={AlertCircle}
        items={[
          { label: 'High', value: metrics.highPriority, color: 'bg-red-500' },
          { label: 'Medium', value: metrics.mediumPriority, color: 'bg-amber-500' },
          { label: 'Low', value: metrics.lowPriority, color: 'bg-gray-500' },
        ]}
      />

    </div>
  );
}