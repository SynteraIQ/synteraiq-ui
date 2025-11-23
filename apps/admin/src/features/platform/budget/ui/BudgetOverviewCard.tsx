'use client';

import { Card, Badge, Progress, cn } from '@synteraiq/design-system';
import {
  TrendingUp,
  TrendingDown,
  ArrowRight,
  DollarSign,
  PieChart,
  Activity
} from 'lucide-react';
import type { BudgetOverview, BudgetStatusLevel } from '../model/budget-types';

interface BudgetOverviewCardProps {
  data: BudgetOverview;
  className?: string;
  compact?: boolean;
}

export function BudgetOverviewCard({ data, className, compact = false }: BudgetOverviewCardProps) {
  // Handle missing data
  if (!data) {
    return (
      <Card className={cn('p-4', className)}>
        <p className="text-center text-muted-foreground">No budget data available</p>
      </Card>
    );
  }

  const getStatusColor = (level?: BudgetStatusLevel) => {
    switch (level) {
      case 'critical': return 'text-destructive';
      case 'warning': return 'text-yellow-600';
      case 'normal': return 'text-green-600';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBadgeVariant = (level?: BudgetStatusLevel): 'destructive' | 'warning' | 'success' | 'default' => {
    switch (level) {
      case 'critical': return 'destructive';
      case 'warning': return 'warning';
      case 'normal': return 'success';
      default: return 'default';
    }
  };

  const utilizationColor =
    data.utilization_rate > 90 ? 'bg-destructive' :
    data.utilization_rate > 75 ? 'bg-yellow-500' :
    'bg-green-500';

  if (compact) {
    return (
      <Card className={cn('p-4', className)}>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">Budget Status</span>
            </div>
            {data.status?.level && (
              <Badge variant={getStatusBadgeVariant(data.status.level)} className="text-xs">
                {data.status.level}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-semibold">{data.total_budget_display || formatCurrency(data.total_budget || 0)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Available</p>
              <p className="font-semibold text-green-600">{data.available_display || formatCurrency(data.available || 0)}</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">Utilization</span>
              <span className="text-xs font-medium">{data.utilization_rate || 0}%</span>
            </div>
            <Progress value={data.utilization_rate || 0} className="h-2" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={cn('p-6', className)}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Budget Overview</h3>
              <p className="text-sm text-muted-foreground">{data.status?.message || 'Budget information'}</p>
            </div>
          </div>
          {data.status?.level && (
            <Badge
              variant={getStatusBadgeVariant(data.status.level)}
              className="text-xs px-2 py-1"
            >
              {data.status.level.toUpperCase()}
            </Badge>
          )}
        </div>

        {/* Budget Amounts Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Total Budget</p>
            <p className="text-xl font-bold">{data.total_budget_display || formatCurrency(data.total_budget || 0)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Allocated</p>
            <p className="text-xl font-bold">{data.allocated_display || formatCurrency(data.allocated || 0)}</p>
            {data.allocated && data.total_budget ? (
              <p className="text-xs text-muted-foreground">
                {((data.allocated / data.total_budget) * 100).toFixed(1)}% of total
              </p>
            ) : null}
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Spent</p>
            <p className="text-xl font-bold text-orange-600">{data.spent_display || formatCurrency(data.spent || 0)}</p>
            {data.spending_rate !== undefined && (
              <p className="text-xs text-muted-foreground">
                {data.spending_rate}% spent
              </p>
            )}
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Available</p>
            <p className="text-xl font-bold text-green-600">{data.available_display || formatCurrency(data.available || 0)}</p>
            {data.available && data.total_budget ? (
              <p className="text-xs text-muted-foreground">
                {((data.available / data.total_budget) * 100).toFixed(1)}% remaining
              </p>
            ) : null}
          </div>
        </div>

        {/* Progress Bars */}
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity className="h-3 w-3 text-muted-foreground" />
                <span className="text-sm font-medium">Utilization Rate</span>
              </div>
              <span className="text-sm font-semibold">{data.utilization_rate || 0}%</span>
            </div>
            <Progress
              value={data.utilization_rate || 0}
              className="h-2"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-3 w-3 text-muted-foreground" />
                <span className="text-sm font-medium">Spending Rate</span>
              </div>
              <span className="text-sm font-semibold">{data.spending_rate || 0}%</span>
            </div>
            <Progress
              value={data.spending_rate || 0}
              className="h-2"
            />
          </div>
        </div>

        {/* Status Breakdown */}
        {data.breakdown_by_status && (
          <div className="pt-3 border-t">
            <p className="text-sm font-medium mb-3">Proposal Status Breakdown</p>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(data.breakdown_by_status).map(([status, info]) => (
                <div key={status} className="text-center">
                  <p className="text-2xl font-bold">{info.count}</p>
                  <p className="text-xs text-muted-foreground capitalize">{status}</p>
                  <p className="text-xs font-medium">{formatCurrency(info.amount)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Department Allocations */}
        {data.department_allocations && data.department_allocations.length > 0 && (
          <div className="pt-3 border-t">
            <p className="text-sm font-medium mb-3">Top Department Allocations</p>
            <div className="space-y-2">
              {data.department_allocations.slice(0, 3).map((dept, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-sm">{dept.department}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {formatCurrency(dept.utilized)} / {formatCurrency(dept.allocated)}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {((dept.utilized / dept.allocated) * 100).toFixed(0)}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
    notation: 'compact'
  }).format(amount);
}