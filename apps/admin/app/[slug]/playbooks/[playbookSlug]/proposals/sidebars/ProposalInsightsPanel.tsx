'use client';

import {
  Card,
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
import { Proposal } from '@/src/features/playbooks/capex/proposals/model/types';

export function ProposalInsightsPanel({ proposals, fiscalYear }: {
  proposals: Proposal[];
  fiscalYear?: string;
}) {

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

    // Unbudgeted Workflow v2 - dashboard tiles
    const crossUtilBudgeted = proposals.filter(
      p => (p.is_budgeted || p.category === 'budgeted') && p.cross_util_type && p.cross_util_type !== 'none'
    ).reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);
    const crossUtilUnbudgeted = proposals.filter(
      p => (!p.is_budgeted || p.category === 'unbudgeted') && p.cross_util_type && p.cross_util_type !== 'none'
    ).reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);
    const unbudgetedFresh = proposals.filter(
      p => (!p.is_budgeted || p.category === 'unbudgeted') && (!p.cross_util_type || p.cross_util_type === 'none')
    ).reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);
    const totalAopBudgeted = budgeted > 0
      ? proposals.filter(p => p.is_budgeted || p.category === 'budgeted')
          .reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0)
      : 0;
    const totalCapEx = totalAopBudgeted + unbudgetedFresh;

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
      budgetApproved,
      totalAopBudgeted,
      crossUtilBudgeted,
      crossUtilUnbudgeted,
      unbudgetedFresh,
      totalCapEx
    };
  }, [proposals]);

  return (
    <div className={linearTokens.sidebar.container}>
      {/* Status Metrics */}
      <div className="space-y-2">
          {/* Total - Full width */}
          <div className={linearTokens.sidebar.metricCard.base}>
            <div className="flex items-center justify-between mb-1">
              <span className={linearTokens.sidebar.metricCard.label}>Total</span>
              <FileText className={linearTokens.sidebar.metricCard.icon} />
            </div>
            <p className={linearTokens.sidebar.metricCard.value}>{metrics.total}</p>
          </div>

          {/* 2-Column Grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Draft */}
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Draft</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.draft}</p>
            </div>

            {/* Pending */}
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Pending</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.pendingApproval}</p>
            </div>

            {/* Approved */}
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Approved</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.approved}</p>
            </div>

            {/* Rejected */}
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Rejected</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.rejected}</p>
            </div>

            {/* Hold */}
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Hold</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.onHold}</p>
            </div>
          </div>
        </div>

      {/* Unbudgeted Workflow v2 - Dashboard Tiles */}
      {metrics.total > 0 && (
        <div className="space-y-2 mt-4">
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wide">CapEx Dashboard</h4>
          <div className="grid grid-cols-2 gap-2">
            {(
              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase">Total AOP-Budgeted</span>
                <p className="text-sm font-semibold">₹{(metrics.totalAopBudgeted || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
            )}
            {metrics.crossUtilBudgeted > 0 && (
              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase">Cross-Util Budgeted</span>
                <p className="text-sm font-semibold">₹{(metrics.crossUtilBudgeted || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
            )}
            {metrics.crossUtilUnbudgeted > 0 && (
              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase">Cross-Util Unbudgeted</span>
                <p className="text-sm font-semibold">₹{(metrics.crossUtilUnbudgeted || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
            )}
            {(
              <div className={linearTokens.sidebar.metricCard.base}>
                <span className="text-[10px] text-muted-foreground uppercase">Unbudgeted-Fresh</span>
                <p className="text-sm font-semibold">₹{(metrics.unbudgetedFresh || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
            )}
            {(
              <div className={linearTokens.sidebar.metricCard.base + ' col-span-2'}>
                <span className="text-[10px] text-muted-foreground uppercase">Total CapEx</span>
                <p className="text-base font-bold">₹{(metrics.totalCapEx || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
            )}
          </div>
        </div>
      )}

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