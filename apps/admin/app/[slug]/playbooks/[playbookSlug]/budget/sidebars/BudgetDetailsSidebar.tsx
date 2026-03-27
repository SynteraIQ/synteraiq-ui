'use client';

import { useMemo } from 'react';
import { Badge, MetricCard } from '@synteraiq/design-system';
import { Activity, Building2, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { useBudgetIQ } from '@/src/features/playbooks/capex/providers/BudgetIQContext';
import { displayBudgetInr } from '@/src/features/playbooks/capex/projects/utils/inrCrLFormat';

export function BudgetDetailsSidebar() {
  const { selectedBudget, fiscalYears } = useBudgetIQ();

  const yearRows = useMemo(() => {
    if (!selectedBudget?.years) return [];
    return Object.keys(selectedBudget.years)
      .map(Number)
      .filter((y) => Number.isFinite(y))
      .sort((a, b) => a - b);
  }, [selectedBudget]);

  if (!selectedBudget) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-sm">Select a row in the budget list to see budget details</p>
      </div>
    );
  }

  const title = selectedBudget.project_name || selectedBudget.department_name || 'Budget';
  const subtitle = selectedBudget.project_no
    ? `${selectedBudget.project_no} · ${selectedBudget.department_name}`
    : selectedBudget.department_name;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Entity</p>
        <Badge variant={selectedBudget.type === 'project' ? 'secondary' : 'outline'} className="text-[10px] mb-2">
          {selectedBudget.type === 'project' ? 'Project' : 'Department'}
        </Badge>
        <h3 className="text-sm font-semibold text-foreground leading-snug line-clamp-2">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{subtitle}</p>
      </div>

      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Totals (all years)</p>
        <div className="grid grid-cols-1 gap-2">
          <MetricCard
            title="Total budget"
            value={displayBudgetInr(selectedBudget.total_budget_display, selectedBudget.total_budget)}
            icon={TrendingUp}
            color="info"
            className="border border-border/60"
          />
          <MetricCard
            title="Allocated"
            value={displayBudgetInr(selectedBudget.total_allocated_display, selectedBudget.total_allocated)}
            icon={CheckCircle}
            color="success"
            className="border border-border/60"
          />
          <MetricCard
            title="Reserved"
            value={displayBudgetInr(selectedBudget.total_reserved_display, selectedBudget.total_reserved)}
            icon={Clock}
            color="warning"
            className="border border-border/60"
          />
          <MetricCard
            title="Available"
            value={displayBudgetInr(selectedBudget.total_available_display, selectedBudget.total_available)}
            icon={Activity}
            color="default"
            className="border border-border/60"
          />
        </div>
      </div>

      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">
          Year-wise (₹ L or Cr)
        </p>
        <div className="rounded-lg border border-border/60 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/40 border-b border-border/60">
                <th className="text-left font-medium text-muted-foreground px-2 py-2">FY</th>
                <th className="text-right font-medium text-muted-foreground px-2 py-2 tabular-nums">Budget</th>
                <th className="text-right font-medium text-muted-foreground px-2 py-2 tabular-nums">Alloc.</th>
                <th className="text-right font-medium text-muted-foreground px-2 py-2 tabular-nums">Res.</th>
                <th className="text-right font-medium text-muted-foreground px-2 py-2 tabular-nums">Avail.</th>
              </tr>
            </thead>
            <tbody>
              {yearRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-2 py-3 text-muted-foreground text-center">
                    No year rows
                  </td>
                </tr>
              ) : (
                yearRows.map((fy) => {
                  const y = selectedBudget.years[fy];
                  if (!y) return null;
                  return (
                    <tr key={fy} className="border-b border-border/40 last:border-0">
                      <td className="px-2 py-2 font-medium text-foreground">FY{fy}</td>
                      <td className="px-2 py-2 text-right tabular-nums text-blue-700 dark:text-blue-400">
                        {displayBudgetInr(y.budget_display, y.budget)}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-green-700 dark:text-green-400">
                        {displayBudgetInr(y.allocated_display, y.allocated)}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-amber-700 dark:text-amber-400">
                        {displayBudgetInr(y.reserved_display, y.reserved)}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-foreground">
                        {displayBudgetInr(y.available_display, y.available)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {fiscalYears.length > 0 && yearRows.length === 0 && (
          <p className="text-[11px] text-muted-foreground mt-1">
            Fiscal years from workspace: {fiscalYears.join(', ')}
          </p>
        )}
      </div>
    </div>
  );
}
