import { memo } from 'react';
import { cn } from '@synteraiq/design-system';
import { formatCurrency } from '@/src/features/platform/common/utils/format';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Badge,
} from '@synteraiq/design-system';
import { TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';

import type { FiscalYearComparisonProps, FiscalYearData } from './FiscalYearComparison.types';

export const FiscalYearComparison = memo(function FiscalYearComparison({
  data,
  totals,
  year_over_year_change,
  className,
}: FiscalYearComparisonProps) {
  const years = data ?? [];
  const maxBudget = years.length > 0 ? Math.max(...years.map(y => y.total_budget ?? 0)) : 0;

  const budgetChange = year_over_year_change?.budget_change_percentage;
  const allocationChange = year_over_year_change?.allocation_change_percentage;

  const getTrendIcon = (change?: number) => {
    if (change === undefined || change === null) return null;
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const getTrendColor = (change?: number) => {
    if (change === undefined || change === null) return 'text-muted-foreground';
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-muted-foreground';
  };

  if (!years.length) {
    return (
      <Card className={className}>
        <CardContent className="flex h-40 items-center justify-center text-muted-foreground">
          No fiscal year data available
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('', className)}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            Fiscal Year Comparison
          </span>
          {budgetChange !== undefined && (
            <div className="flex items-center gap-1 text-sm">
              {getTrendIcon(budgetChange)}
              <span className={getTrendColor(budgetChange)}>
                {budgetChange > 0 ? '+' : ''}{budgetChange.toFixed(1)}% YoY
              </span>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Year-over-Year Summary */}
        {(budgetChange !== undefined || allocationChange !== undefined) && (
          <div className="grid gap-4 rounded-lg bg-muted/50 p-3 sm:grid-cols-2">
            {budgetChange !== undefined && (
              <div className="flex items-center gap-2">
                {getTrendIcon(budgetChange)}
                <div className="text-sm">
                  <span className="text-muted-foreground">Budget Change: </span>
                  <span className={cn('font-semibold', getTrendColor(budgetChange))}>
                    {budgetChange > 0 ? '+' : ''}{budgetChange.toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
            {allocationChange !== undefined && (
              <div className="flex items-center gap-2">
                {getTrendIcon(allocationChange)}
                <div className="text-sm">
                  <span className="text-muted-foreground">Allocation Change: </span>
                  <span className={cn('font-semibold', getTrendColor(allocationChange))}>
                    {allocationChange > 0 ? '+' : ''}{allocationChange.toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Fiscal Year Bars */}
        <div className="space-y-4">
          {years.map((year) => (
            <FiscalYearBar key={year.fiscal_year} year={year} maxBudget={maxBudget} />
          ))}
        </div>

        {/* Totals */}
        {totals && (
          <div className="mt-4 border-t pt-4">
            <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="text-muted-foreground">Total Budget: </span>
                <span className="font-semibold">
                  {totals.total_budget_display || formatCurrency(totals.total_budget)}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Total Allocated: </span>
                <span className="font-semibold">
                  {totals.allocated_display || formatCurrency(totals.allocated)}
                </span>
              </div>
              {totals.reserved !== undefined && (
                <div>
                  <span className="text-muted-foreground">Total Reserved: </span>
                  <span className="font-semibold">
                    {totals.reserved_display || formatCurrency(totals.reserved)}
                  </span>
                </div>
              )}
              {totals.available !== undefined && (
                <div>
                  <span className="text-muted-foreground">Total Available: </span>
                  <span className="font-semibold">
                    {totals.available_display || formatCurrency(totals.available)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

interface FiscalYearBarProps {
  year: FiscalYearData;
  maxBudget: number;
}

function FiscalYearBar({ year, maxBudget }: FiscalYearBarProps) {
  const budgetWidth = maxBudget > 0 ? ((year.total_budget ?? 0) / maxBudget) * 100 : 0;
  const utilization = year.utilization_percentage ?? 0;

  const utilizationColor = utilization >= 90
    ? 'text-red-600'
    : utilization >= 70
    ? 'text-yellow-600'
    : 'text-green-600';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono">
            FY{year.fiscal_year}
          </Badge>
          <span className="text-sm font-medium">
            {year.total_budget_display || formatCurrency(year.total_budget ?? 0)}
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {year.project_count !== undefined && (
            <span>{year.project_count} projects</span>
          )}
          {year.department_count !== undefined && (
            <span>{year.department_count} depts</span>
          )}
          <span className={cn('font-medium', utilizationColor)}>
            {utilization.toFixed(1)}% utilized
          </span>
        </div>
      </div>

      {/* Budget bar showing relative size */}
      <div className="relative h-8 w-full overflow-hidden rounded-md bg-muted">
        <div
          className="absolute inset-y-0 left-0 bg-primary/20"
          style={{ width: `${budgetWidth}%` }}
        />
        <div
          className="absolute inset-y-0 left-0 bg-primary"
          style={{ width: `${(budgetWidth * utilization) / 100}%` }}
        />
        <div className="absolute inset-0 flex items-center px-3">
          <span className="text-xs font-medium">
            Allocated: {year.allocated_display || formatCurrency(year.allocated ?? 0)}
          </span>
        </div>
      </div>
    </div>
  );
}
