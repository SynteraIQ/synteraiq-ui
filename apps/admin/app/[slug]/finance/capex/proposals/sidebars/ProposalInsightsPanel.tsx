'use client';

import {
  Card,
  formatCurrencyDetailed,
  MetricCard,
  ProgressCard,
  cn,
  linearTokens,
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

  // Status colors (consistent with main insights page)
  const statusColors = {
    approved: '#10b981',
    pending: '#3b82f6',
    draft: '#6b7280',
    rejected: '#ef4444',
    hold: '#f59e0b',
  };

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
    <div className={linearTokens.sidebar.container}>
      {/* Status Filters */}
      <div>
        <h3 className={linearTokens.sidebar.section.header}>Status Overview</h3>
        <div className="space-y-2">
          {/* Total - Full width */}
          <div
            onClick={() => setActiveFilter(null)}
            className={cn(
              linearTokens.sidebar.metricCard.base,
              activeFilter === null && linearTokens.sidebar.metricCard.selected
            )}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={linearTokens.sidebar.metricCard.label}>Total</span>
              <FileText className={linearTokens.sidebar.metricCard.icon} />
            </div>
            <p className={linearTokens.sidebar.metricCard.value}>{metrics.total}</p>
          </div>

          {/* 2-Column Grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Draft */}
            <div
              onClick={() => setActiveFilter(activeFilter === 'draft' ? null : 'draft')}
              className={cn(
                linearTokens.sidebar.metricCard.base,
                activeFilter === 'draft' && linearTokens.sidebar.metricCard.selected
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Draft</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.draft}</p>
            </div>

            {/* Pending */}
            <div
              onClick={() => setActiveFilter(activeFilter === 'pending_approval' ? null : 'pending_approval')}
              className={cn(
                linearTokens.sidebar.metricCard.base,
                activeFilter === 'pending_approval' && linearTokens.sidebar.metricCard.selected
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Pending</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.pendingApproval}</p>
            </div>

            {/* Approved */}
            <div
              onClick={() => setActiveFilter(activeFilter === 'approved' ? null : 'approved')}
              className={cn(
                linearTokens.sidebar.metricCard.base,
                activeFilter === 'approved' && linearTokens.sidebar.metricCard.selected
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Approved</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.approved}</p>
            </div>

            {/* Rejected */}
            <div
              onClick={() => setActiveFilter(activeFilter === 'rejected' ? null : 'rejected')}
              className={cn(
                linearTokens.sidebar.metricCard.base,
                activeFilter === 'rejected' && linearTokens.sidebar.metricCard.selected
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Rejected</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.rejected}</p>
            </div>

            {/* Hold */}
            <div
              onClick={() => setActiveFilter(activeFilter === 'on_hold' ? null : 'on_hold')}
              className={cn(
                linearTokens.sidebar.metricCard.base,
                activeFilter === 'on_hold' && linearTokens.sidebar.metricCard.selected
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Hold</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.onHold}</p>
            </div>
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