'use client';

import { Card, formatCurrencyCompact, cn } from '@synteraiq/design-system';
import { 
  TrendingUp, 
  TrendingDown, 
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
import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
  color?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  subtitle,
  color = 'default',
  className 
}: MetricCardProps) {
  const colorStyles = {
    default: 'bg-background border-border',
    success: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800',
    warning: 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800',
    danger: 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800',
    info: 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800',
  };

  const iconColors = {
    default: 'text-muted-foreground',
    success: 'text-emerald-600 dark:text-emerald-400',
    warning: 'text-amber-600 dark:text-amber-400',
    danger: 'text-red-600 dark:text-red-400',
    info: 'text-blue-600 dark:text-blue-400',
  };

  return (
    <Card className={cn(
      "p-4 transition-all hover:shadow-md border",
      colorStyles[color],
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
            {title}
          </p>
          <p className="text-2xl font-bold text-foreground">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">
              {subtitle}
            </p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trend.isPositive ? (
                <TrendingUp className="h-3 w-3 text-emerald-600" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600" />
              )}
              <span className={cn(
                "text-xs font-medium",
                trend.isPositive ? "text-emerald-600" : "text-red-600"
              )}>
                {trend.value}%
              </span>
            </div>
          )}
        </div>
        <div className={cn(
          "p-2 rounded-lg bg-background/50",
          iconColors[color]
        )}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

interface ProgressCardProps {
  title: string;
  items: Array<{
    label: string;
    value: number;
    color: string;
  }>;
  icon?: LucideIcon;
}

function ProgressCard({ title, items, icon: Icon }: ProgressCardProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card className="p-4 border">
      <div className="flex items-center gap-2 mb-4">
        {Icon && <Icon className="h-4 w-4 text-primary" />}
        <h4 className="text-sm font-semibold text-foreground">{title}</h4>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-muted rounded-full h-3 mb-4 overflow-hidden flex">
        {items.map((item, index) => (
          <div
            key={index}
            className={cn("h-full transition-all", item.color)}
            style={{ width: `${total > 0 ? (item.value / total) * 100 : 0}%` }}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className={cn("w-3 h-3 rounded-full", item.color)} />
              <span className="text-muted-foreground">{item.label}</span>
            </div>
            <span className="font-medium text-foreground">
              {item.value} ({total > 0 ? Math.round((item.value / total) * 100) : 0}%)
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ApprovalInsightsSidebar() {
  const { approvals } = useApprovalIQ();
  const metrics = useApprovalsMetrics(approvals);

  // Calculate trend (mock for now, could be compared to previous period)
  const approvalTrend = metrics.approvalRate > 75 ? { value: 12, isPositive: true } : { value: 8, isPositive: false };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-background to-muted/10">
        <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Approval Insights
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          Real-time metrics and analytics
        </p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          
          {/* Primary Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              title="Total"
              value={metrics.total}
              icon={Users}
              color="default"
              subtitle="All approvals"
            />
            <MetricCard
              title="Pending"
              value={metrics.pending}
              icon={Clock}
              color="info"
              subtitle={`${metrics.overdueCount} overdue`}
            />
            <MetricCard
              title="Approved"
              value={metrics.approved}
              icon={CheckCircle}
              color="success"
              trend={approvalTrend}
            />
            <MetricCard
              title="Rejected"
              value={metrics.rejected}
              icon={XCircle}
              color="danger"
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
          <Card className="p-4 border">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold text-foreground">Financial Overview</h4>
            </div>
            <div className="space-y-3">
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
          <Card className="p-4 border">
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold text-foreground">Performance</h4>
            </div>
            <div className="space-y-3">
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
          <Card className="p-4 border bg-muted/30">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">Avg. Days Pending:</span>
                <span className="font-medium">{Math.round(metrics.averageDaysPending)} days</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <AlertCircle className="h-3 w-3 text-amber-600" />
                <span className="text-muted-foreground">High Priority:</span>
                <span className="font-medium text-amber-600">{metrics.highPriorityCount} items</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <XCircle className="h-3 w-3 text-red-600" />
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