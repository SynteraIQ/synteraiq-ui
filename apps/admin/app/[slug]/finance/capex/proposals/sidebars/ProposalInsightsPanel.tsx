'use client';

import {
  Card,
  formatCurrencyDetailed,
  MetricCard,
  ProgressCard,
  cn
} from '@synteraiq/design-system';
import {
  Activity,
  AlertCircle,
  Briefcase,
  CheckCircle,
  Clock,
  FileText,
  PauseCircle,
  Shield,
  Target,
  XCircle,
  DollarSign,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { useMemo } from 'react';
import { Proposal } from '@/src/features/proposals/model/types';
import { useProposalIQ } from '@/src/providers/ProposalIQContext';

export function ProposalInsightsPanel({ proposals }: { proposals: Proposal[] }) {
  const { activeFilter, setActiveFilter } = useProposalIQ();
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
    
    // Calculate budget metrics
    const totalBudget = 50000000; // 50M - This should come from API/config
    const budgetRequested = proposals
      .filter(p => p.status === 'pending_approval' || p.status === 'submitted')
      .reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);
    const budgetApproved = proposals
      .filter(p => p.status === 'approved' || p.is_approved)
      .reduce((sum, p) => sum + (Number(p.total_cost) || 0), 0);
    const budgetAvailable = totalBudget - budgetApproved;
    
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
      totalBudget,
      budgetRequested,
      budgetApproved,
      budgetAvailable
    };
  }, [proposals]);

  return (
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
            icon={FileText}
            color="default"
            subtitle="All proposals"
            className="h-full"
          />
        </div>
        <div
          onClick={() => setActiveFilter(activeFilter === 'draft' ? null : 'draft')}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === 'draft' && "ring-2 ring-primary rounded-lg"
          )}
        >
          <MetricCard
            title="Draft"
            value={metrics.draft}
            icon={FileText}
            color="default"
            className="h-full"
          />
        </div>
        <div
          onClick={() => setActiveFilter(activeFilter === 'pending_approval' ? null : 'pending_approval')}
          className={cn(
            "cursor-pointer transition-all hover:scale-105 h-full",
            activeFilter === 'pending_approval' && "ring-2 ring-primary rounded-lg"
          )}
        >
          <MetricCard
            title="Pending"
            value={metrics.pendingApproval}
            icon={Clock}
            color="info"
            className="h-full"
          />
        </div>
      </div>

      {/* Primary Metrics Grid - Second Row */}
      <div className="grid grid-cols-3 gap-3">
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
            className="h-full"
          />
        </div>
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
            className="h-full"
          />
        </div>
      </div>

      {/* Budget Overview */}
      <Card className="p-4 border">
        <div className="flex items-center gap-2 mb-3">
          <DollarSign className="h-4 w-4 text-primary" />
          <h4 className="text-sm font-semibold text-foreground">Budget Overview</h4>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <Wallet className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Total Budget</span>
            </div>
            <span className="text-sm font-semibold text-foreground">
              {formatCurrencyDetailed(metrics.totalBudget)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3 text-amber-600" />
              <span className="text-xs text-muted-foreground">Budget Requested</span>
            </div>
            <span className="text-sm font-semibold text-amber-600">
              {formatCurrencyDetailed(metrics.budgetRequested)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <CheckCircle className="h-3 w-3 text-emerald-600" />
              <span className="text-xs text-muted-foreground">Budget Approved</span>
            </div>
            <span className="text-sm font-semibold text-emerald-600">
              {formatCurrencyDetailed(metrics.budgetApproved)}
            </span>
          </div>
          <div className="pt-2 border-t">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3 w-3 text-primary" />
                <span className="text-xs text-muted-foreground font-medium">Budget Available</span>
              </div>
              <span className="text-sm font-bold text-primary">
                {formatCurrencyDetailed(metrics.budgetAvailable)}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Status Distribution */}
      <ProgressCard
        title="Status Distribution"
        icon={Activity}
        items={[
          { label: 'Draft', value: metrics.draft, color: 'bg-gray-500' },
          { label: 'Pending', value: metrics.pendingApproval, color: 'bg-blue-500' },
          { label: 'Approved', value: metrics.approved, color: 'bg-emerald-500' },
          { label: 'On Hold', value: metrics.onHold, color: 'bg-amber-500' },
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
      <Card className="p-4 border bg-muted/30">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs">
            <Shield className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Total Investment:</span>
            <span className="font-medium text-primary">{formatCurrencyDetailed(metrics.totalCost)}</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <AlertCircle className="h-3 w-3 text-amber-600" />
            <span className="text-muted-foreground">High Priority:</span>
            <span className="font-medium text-amber-600">{metrics.highPriority} proposals</span>
          </div>
        </div>
      </Card>
    </div>
  );
}