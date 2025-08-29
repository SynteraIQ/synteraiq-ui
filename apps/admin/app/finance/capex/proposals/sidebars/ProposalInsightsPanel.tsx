'use client';

import {
  Card,
  formatCurrencyDetailed,
  MetricCard,
  ProgressCard,
  useCompactMode
} from '@synteraiq/design-system';
import {
  Activity,
  AlertCircle,
  Briefcase,
  CheckCircle,
  Clock,
  FileText,
  Shield,
  Target,
  XCircle
} from 'lucide-react';
import { useMemo } from 'react';
import { Proposal } from '../../../../../src/features/proposals/model/types';

export function ProposalInsightsPanel({ proposals }: { proposals: Proposal[] }) {
  const { isCompact } = useCompactMode();
  
  const metrics = useMemo(() => {
    const total = proposals.length;
    const draft = proposals.filter(p => p.status === 'draft').length;
    const pendingApproval = proposals.filter(p => p.status === 'pending_approval').length;
    const approved = proposals.filter(p => p.status === 'approved' || p.is_approved).length;
    const rejected = proposals.filter(p => p.status === 'rejected').length;
    
    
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
    console.log('total cost', totalCost);
    return {
      total,
      draft,
      pendingApproval,
      approved,
      rejected,
      budgeted,
      unbudgeted,
      highPriority,
      mediumPriority,
      lowPriority,
      approvalRate,
      completionRate,
      budgetedRate,
      totalCost
    };
  }, [proposals]);

  return (
    <div className={isCompact ? "space-y-3" : "space-y-4"}>
      {/* Primary Metrics Grid */}
      <div className={`grid grid-cols-2 ${isCompact ? "gap-2" : "gap-3"}`}>
        <MetricCard
          title="Total Proposals"
          value={metrics.total}
          icon={FileText}
          color="default"
          size={isCompact ? "compact" : "default"}
        />
        <MetricCard
          title="Approved"
          value={metrics.approved}
          icon={CheckCircle}
          color="success"
          size={isCompact ? "compact" : "default"}
        />
        <MetricCard
          title="Pending Approval"
          value={metrics.pendingApproval}
          icon={Clock}
          color="info"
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

      {/* Financial Overview */}
     

      {/* Status Distribution */}
      <ProgressCard
        title="Status Distribution"
        icon={Activity}
        items={[
          { label: 'Draft', value: metrics.draft, color: 'bg-gray-500' },
          { label: 'Submitted', value: metrics.pendingApproval, color: 'bg-blue-500' },
          { label: 'Approved', value: metrics.approved, color: 'bg-emerald-500' },
          { label: 'Rejected', value: metrics.rejected, color: 'bg-red-500' },
        ]}
      />

      {/* Budget Category Distribution */}
      <ProgressCard
        title="Budget Category"
        icon={Briefcase}
        items={[
          { label: 'Budgeted', value: metrics.budgeted, color: 'bg-green-500' },
          { label: 'Unbudgeted', value: metrics.unbudgeted, color: 'bg-amber-500' },
        ]}
      />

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
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Budgeted Rate</span>
              <span className="font-medium text-green-600">{Math.round(metrics.budgetedRate)}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: `${metrics.budgetedRate}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Key Metrics Summary */}
      <Card className={`${isCompact ? "p-2.5" : "p-4"} border bg-muted/30`}>
        <div className={isCompact ? "space-y-1.5" : "space-y-2"}>
          <div className={`flex items-center gap-2 ${isCompact ? "text-[10px]" : "text-xs"}`}>
            <Shield className={isCompact ? "h-2.5 w-2.5" : "h-3 w-3"} />
            <span className="text-muted-foreground">Total Investment:</span>
            <span className="font-medium text-primary">{formatCurrencyDetailed(metrics.totalCost)}</span>
          </div>
          <div className={`flex items-center gap-2 ${isCompact ? "text-[10px]" : "text-xs"}`}>
            <AlertCircle className={isCompact ? "h-2.5 w-2.5" : "h-3 w-3"} />
            <span className="text-muted-foreground">High Priority:</span>
            <span className="font-medium text-amber-600">{metrics.highPriority} proposals</span>
          </div>
        </div>
      </Card>
    </div>
  );
}