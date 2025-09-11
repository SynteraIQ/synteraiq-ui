'use client';

import { 
  Card, 
  formatCurrencyCompact, 
  cn,
  MetricCard,
  ProgressCard 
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
  Target
} from 'lucide-react';
import { useApprovalIQ } from '@/src/providers/ApprovalIQContext';
import { useApprovalsMetrics } from '@/src/features/approvals/hooks/use-approvals-metrics';

export function ApprovalInsightsSidebar() {
  const { approvals, setActiveFilter, activeFilter } = useApprovalIQ();
  const metrics = useApprovalsMetrics(approvals);

  // Calculate trend (mock for now, could be compared to previous period)
  const approvalTrend = metrics.approvalRate > 75 ? { value: 12, isPositive: true } : { value: 8, isPositive: false };

  return (
    <div className="flex flex-col h-full">
     
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto space-y-4 py-4">
        <div className="space-y-4">
          
          {/* Primary Metrics Grid - First Row */}
          <div className="grid grid-cols-3 gap-3">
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
                icon={Activity}
                color="default"
                subtitle="All approvals"
                className="h-full"
              />
            </div>
            <div
              onClick={() => setActiveFilter(activeFilter === 'pending' ? null : 'pending')}
              className={cn(
                "cursor-pointer transition-all hover:scale-105 h-full",
                activeFilter === 'pending' && "ring-2 ring-primary rounded-lg"
              )}
            >
              <MetricCard
                title="Pending"
                value={metrics.pending}
                icon={Clock}
                color="info"
                subtitle={`${metrics.overdueCount} overdue`}
                className="h-full"
              />
            </div>
            <div
              onClick={() => setActiveFilter(activeFilter === 'approved' ? null : 'approved')}
              className={cn(
                "cursor-pointer transition-all hover:scale-105 h-full",
                activeFilter === 'approved' && "ring-2 ring-primary rounded-lg"
              )}
            >
              <MetricCard
                title="Approved"
                value={metrics.approved}
                icon={CheckCircle}
                color="success"
                trend={approvalTrend}
                className="h-full"
              />
            </div>
          </div>

          {/* Primary Metrics Grid - Second Row */}
          <div className="grid grid-cols-3 gap-3">
            <div
              onClick={() => setActiveFilter(activeFilter === 'rejected' ? null : 'rejected')}
              className={cn(
                "cursor-pointer transition-all hover:scale-105 h-full",
                activeFilter === 'rejected' && "ring-2 ring-primary rounded-lg"
              )}
            >
              <MetricCard
                title="Rejected"
                value={metrics.rejected}
                icon={XCircle}
                color="danger"
                className="h-full"
              />
            </div>
            <div
              onClick={() => setActiveFilter(activeFilter === 'on_hold' ? null : 'on_hold')}
              className={cn(
                "cursor-pointer transition-all hover:scale-105 h-full",
                activeFilter === 'on_hold' && "ring-2 ring-primary rounded-lg"
              )}
            >
              <MetricCard
                title="On Hold"
                value={metrics.onHold}
                icon={PauseCircle}
                color="warning"
                subtitle="Awaiting information"
                className="h-full"
              />
            </div>
          </div>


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
                  <div 
                    key={priority} 
                    className="flex justify-between items-center cursor-pointer hover:bg-muted/50 p-1 rounded"
                    onClick={() => setActiveFilter(
                      activeFilter === `${priority}_priority` ? null : `${priority}_priority`
                    )}
                  >
                    <span className="text-xs text-muted-foreground capitalize">{priority}</span>
                    <span className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded-full",
                      priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400' :
                      priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-950/50 dark:text-gray-400',
                      activeFilter === `${priority}_priority` && "ring-2 ring-primary"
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
                    <div 
                      key={dept} 
                      className="flex justify-between items-center cursor-pointer hover:bg-muted/50 p-1 rounded"
                      onClick={() => setActiveFilter(
                        activeFilter === `dept_${dept}` ? null : `dept_${dept}`
                      )}
                    >
                      <span className={cn(
                        "text-xs text-muted-foreground truncate flex-1 mr-2",
                        activeFilter === `dept_${dept}` && "font-semibold"
                      )}>
                        {dept}
                      </span>
                      <span className={cn(
                        "text-xs font-medium",
                        activeFilter === `dept_${dept}` && "text-primary"
                      )}>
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
              <div 
                className="flex items-center gap-2 text-xs cursor-pointer hover:bg-muted/50 p-1 rounded"
                onClick={() => setActiveFilter(activeFilter === 'high_priority' ? null : 'high_priority')}
              >
                <AlertCircle className="h-3 w-3 text-amber-600" />
                <span className="text-muted-foreground">High Priority:</span>
                <span className={cn(
                  "font-medium text-amber-600",
                  activeFilter === 'high_priority' && "underline"
                )}>{metrics.highPriorityCount} items</span>
              </div>
              <div 
                className="flex items-center gap-2 text-xs cursor-pointer hover:bg-muted/50 p-1 rounded"
                onClick={() => setActiveFilter(activeFilter === 'overdue' ? null : 'overdue')}
              >
                <XCircle className="h-3 w-3 text-red-600" />
                <span className="text-muted-foreground">Overdue:</span>
                <span className={cn(
                  "font-medium text-red-600",
                  activeFilter === 'overdue' && "underline"
                )}>{metrics.overdueCount} items</span>
              </div>
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
}