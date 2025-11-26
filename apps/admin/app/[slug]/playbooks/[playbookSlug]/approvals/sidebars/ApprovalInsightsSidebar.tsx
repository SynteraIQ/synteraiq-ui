'use client';

import {
  Card,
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
import { useApprovalIQ } from '@/src/features/playbooks/capex/providers/ApprovalIQContext';
import { useApprovalsMetrics } from '@/src/features/playbooks/capex/approvals/hooks/use-approvals-metrics';

export function ApprovalInsightsSidebar() {
  const { approvals } = useApprovalIQ();
  const metrics = useApprovalsMetrics(approvals);

  return (
    <div className={linearTokens.sidebar.container}>
      {/* Status Metrics */}
      <div className="space-y-2">
          {/* Total - Full width */}
          <div className={linearTokens.sidebar.metricCard.base}>
            <div className="flex items-center justify-between mb-1">
              <span className={linearTokens.sidebar.metricCard.label}>Total</span>
              <Activity className={linearTokens.sidebar.metricCard.icon} />
            </div>
            <p className={linearTokens.sidebar.metricCard.value}>{metrics.total}</p>
          </div>

          {/* 2-Column Grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Pending */}
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Pending</span>
              </div>
              <p className="text-xl font-semibold text-foreground">{metrics.pending}</p>
              {metrics.overdueCount > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1">{metrics.overdueCount} overdue</p>
              )}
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

      <div className={linearTokens.sidebar.section.divider} />

      {/* Financial Metrics */}
      <div>
        <h3 className={linearTokens.sidebar.section.header}>Financial Overview</h3>
        <Card className={linearTokens.sidebar.infoCard.container}>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Total Amount</span>
              <span className="text-sm font-semibold text-foreground">
                {metrics.totalAmount}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Average</span>
              <span className="text-sm font-medium text-foreground">
                {metrics.averageAmount}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}