'use client';

import {
  Card,
  formatCurrencyCompact,
  cn,
  MetricCard,
  linearTokens,
} from '@synteraiq/design-system';
import {
  CheckCircle,
  XCircle,
  PauseCircle,
  Clock,
  AlertCircle,
  DollarSign,
  Building2,
  Activity
} from 'lucide-react';
import { useApprovalIQ } from '@/src/providers/ApprovalIQContext';
import { useApprovalsMetrics } from '@/src/features/approvals/hooks/use-approvals-metrics';

export function ApprovalInsightsSidebar() {
  const { approvals, setActiveFilter, activeFilter } = useApprovalIQ();
  const metrics = useApprovalsMetrics(approvals);

  // Status colors (consistent)
  const statusColors = {
    approved: '#10b981',
    pending: '#3b82f6',
    draft: '#6b7280',
    rejected: '#ef4444',
    hold: '#f59e0b',
  };

  // Calculate trend (mock for now, could be compared to previous period)
  const approvalTrend = metrics.approvalRate > 75 ? { value: 12, isPositive: true } : { value: 8, isPositive: false };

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
              <Activity className={linearTokens.sidebar.metricCard.icon} />
            </div>
            <p className={linearTokens.sidebar.metricCard.value}>{metrics.total}</p>
          </div>

          {/* 2-Column Grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Pending */}
            <div
              onClick={() => setActiveFilter(activeFilter === 'pending' ? null : 'pending')}
              className={cn(
                linearTokens.sidebar.metricCard.base,
                activeFilter === 'pending' && linearTokens.sidebar.metricCard.selected
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Pending</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.pending}</p>
              {metrics.overdueCount > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1">{metrics.overdueCount} overdue</p>
              )}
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

      <div className={linearTokens.sidebar.section.divider} />

      {/* Financial Metrics */}
      <div>
        <h3 className={linearTokens.sidebar.section.header}>Financial Overview</h3>
        <Card className={linearTokens.sidebar.infoCard.container}>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Total Amount</span>
              <span className="text-sm font-semibold text-foreground">
                {formatCurrencyCompact(metrics.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Average</span>
              <span className="text-sm font-medium text-foreground">
                {formatCurrencyCompact(metrics.averageAmount)}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}