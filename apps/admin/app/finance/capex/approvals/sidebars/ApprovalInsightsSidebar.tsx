'use client';

import { 
  Card, 
  formatCurrencyCompact, 
  cn,
  MetricCard,
  ProgressCard,
  useCompactMode 
} from '@synteraiq/design-system';
import { 
  CheckCircle, 
  XCircle, 
  PauseCircle, 
  Clock,
  AlertCircle,
  DollarSign,
  Building2,
  Activity,
  Target,
  Users
} from 'lucide-react';
import { useApprovalIQ } from '../ApprovalIQContext';
import { useApprovalsMetrics } from '@/src/features/approvals/hooks/use-approvals-metrics';

export function ApprovalInsightsSidebar() {
  const { approvals } = useApprovalIQ();
  const metrics = useApprovalsMetrics(approvals);
  const { isCompact } = useCompactMode();

  // Calculate trend (mock for now, could be compared to previous period)
  const approvalTrend = metrics.approvalRate > 75 ? { value: 12, isPositive: true } : { value: 8, isPositive: false };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`${isCompact ? "p-3" : "p-4"} border-b bg-gradient-to-r from-background to-muted/10`}>
        <h3 className={`${isCompact ? "text-sm" : "text-base"} font-semibold text-foreground flex items-center gap-2`}>
          <Activity className={isCompact ? "h-3 w-3" : "h-4 w-4"} />
          Approval Insights
        </h3>
        <p className={`${isCompact ? "text-[10px]" : "text-xs"} text-muted-foreground mt-1`}>
          Real-time metrics and analytics
        </p>
      </div>

      {/* Scrollable Content */}
      <div className={`flex-1 overflow-y-auto ${isCompact ? "space-y-3 py-3" : "space-y-4 py-4"}`}>
        <div className={isCompact ? "space-y-3" : "space-y-4"}>
          
          {/* Primary Metrics Grid */}
          <div className={`grid grid-cols-2 ${isCompact ? "gap-2" : "gap-3"}`}>
            <MetricCard
              title="Total"
              value={metrics.total}
              icon={Users}
              color="default"
              subtitle="All approvals"
              size={isCompact ? "compact" : "default"}
            />
            <MetricCard
              title="Pending"
              value={metrics.pending}
              icon={Clock}
              color="info"
              subtitle={`${metrics.overdueCount} overdue`}
              size={isCompact ? "compact" : "default"}
            />
            <MetricCard
              title="Approved"
              value={metrics.approved}
              icon={CheckCircle}
              color="success"
              trend={approvalTrend}
              size={isCompact ? "compact" : "default"}
            />
            <MetricCard
              title="Rejected"
              value={metrics.rejected}
              icon={XCircle}
              color="danger"
              size={isCompact ? "compact" : "default"}
            />
          </div>

          {/* On Hold Metric */}
          <MetricCard
            title="On Hold"
            value={metrics.onHold}
            icon={PauseCircle}
            color="warning"
            subtitle="Awaiting information"
            className="w-full"
            size={isCompact ? "compact" : "default"}
          />

          {/* Status Distribution */}
          <ProgressCard
            title="Status Distribution"
            icon={Activity}
            items={[
              { label: 'Approved', value: metrics.approved, color: 'bg-emerald-500' },
              { label: 'Pending', value: metrics.pending, color: 'bg-blue-500' },
              { label: 'On Hold', value: metrics.onHold, color: 'bg-amber-500' },
              { label: 'Rejected', value: metrics.rejected, color: 'bg-red-500' },
            ]}
          />

          {/* Financial Metrics */}
          <Card className={`${isCompact ? "p-2.5" : "p-4"} border`}>
            <div className={`flex items-center gap-2 ${isCompact ? "mb-2" : "mb-3"}`}>
              <DollarSign className={isCompact ? "h-3 w-3" : "h-4 w-4"} />
              <h4 className={`${isCompact ? "text-xs" : "text-sm"} font-semibold text-foreground`}>Financial Overview</h4>
            </div>
            <div className={isCompact ? "space-y-2" : "space-y-3"}>
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">Total Amount</span>
                <span className="text-sm font-semibold text-primary">
                  {formatCurrencyCompact(metrics.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">Average Amount</span>
                <span className="text-sm font-medium">
                  {formatCurrencyCompact(metrics.averageAmount)}
                </span>
              </div>
            </div>
          </Card>

          {/* Performance Metrics */}
          <Card className={`${isCompact ? "p-2.5" : "p-4"} border`}>
            <div className={`flex items-center gap-2 ${isCompact ? "mb-2" : "mb-3"}`}>
              <Target className={isCompact ? "h-3 w-3" : "h-4 w-4"} />
              <h4 className={`${isCompact ? "text-xs" : "text-sm"} font-semibold text-foreground`}>Performance</h4>
            </div>
            <div className={isCompact ? "space-y-2" : "space-y-3"}>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Completion Rate</span>
                  <span className="font-medium">{Math.round(metrics.completionRate)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${metrics.completionRate}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Approval Rate</span>
                  <span className="font-medium text-emerald-600">{Math.round(metrics.approvalRate)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full transition-all"
                    style={{ width: `${metrics.approvalRate}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Priority Distribution */}
          {Object.keys(metrics.byPriority).length > 0 && (
            <Card className="p-4 border">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold text-foreground">Priority Breakdown</h4>
              </div>
              <div className="space-y-2">
                {Object.entries(metrics.byPriority).map(([priority, count]) => (
                  <div key={priority} className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground capitalize">{priority}</span>
                    <span className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full",
                      priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400' :
                      priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-950/50 dark:text-gray-400'
                    )}>
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Department Distribution */}
          {Object.keys(metrics.byDepartment).length > 0 && (
            <Card className="p-4 border">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="h-4 w-4 text-primary" />
                <h4 className="text-sm font-semibold text-foreground">By Department</h4>
              </div>
              <div className="space-y-2">
                {Object.entries(metrics.byDepartment)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([dept, count]) => (
                    <div key={dept} className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground truncate flex-1 mr-2">
                        {dept}
                      </span>
                      <span className="text-xs font-medium">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </Card>
          )}

          {/* Key Metrics Summary */}
          <Card className={`${isCompact ? "p-2.5" : "p-4"} border bg-muted/30`}>
            <div className={isCompact ? "space-y-1.5" : "space-y-2"}>
              <div className={`flex items-center gap-2 ${isCompact ? "text-[10px]" : "text-xs"}`}>
                <Clock className={isCompact ? "h-2.5 w-2.5" : "h-3 w-3"} />
                <span className="text-muted-foreground">Avg. Days Pending:</span>
                <span className="font-medium">{Math.round(metrics.averageDaysPending)} days</span>
              </div>
              <div className={`flex items-center gap-2 ${isCompact ? "text-[10px]" : "text-xs"}`}>
                <AlertCircle className={isCompact ? "h-2.5 w-2.5" : "h-3 w-3"} />
                <span className="text-muted-foreground">High Priority:</span>
                <span className="font-medium text-amber-600">{metrics.highPriorityCount} items</span>
              </div>
              <div className={`flex items-center gap-2 ${isCompact ? "text-[10px]" : "text-xs"}`}>
                <XCircle className={isCompact ? "h-2.5 w-2.5" : "h-3 w-3"} />
                <span className="text-muted-foreground">Overdue:</span>
                <span className="font-medium text-red-600">{metrics.overdueCount} items</span>
              </div>
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
}