import { memo, useMemo } from 'react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@synteraiq/design-system';

import { DynamicTableCard } from '@/src/features/platform/dynamic-components/components/common/DynamicTableCard';
import type { AOPProjectStatusSummaryProps } from './AOPProjectStatusSummary.types';

function SummaryMetric({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-semibold text-foreground">{value}</div>
    </div>
  );
}

export const AOPProjectStatusSummary = memo(function AOPProjectStatusSummary({
  data,
  className,
  status,
}: AOPProjectStatusSummaryProps) {
  const statusBreakdown = data?.status_breakdown ?? [];
  const departmentBudgets = data?.department_budgets ?? [];
  const totals = data?.totals;

  const totalsDisplay = useMemo(() => {
    if (!totals) {
      return null;
    }
    return {
      totalProjects: totals.total_projects,
      totalBudget: totals.total_budget_display || String(totals.total_budget || 0),
      totalActuals: totals.total_actuals_display || String(totals.total_actuals || 0),
      totalBalance: totals.total_balance_display || String(totals.total_balance || 0),
    };
  }, [totals]);

  const showTotals = status?.state !== 'loading' && totalsDisplay;
  const hasData = statusBreakdown.length > 0 || departmentBudgets.length > 0;

  return (
    <div className={className}>
      {/* Status Breakdown */}
      {statusBreakdown.length > 0 && (
        <DynamicTableCard
          className="mb-4"
          title="Status breakdown"
          description="Project counts and budgets by status"
          headerRight={
            showTotals ? (
              <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
                <SummaryMetric label="Total projects" value={String(totalsDisplay?.totalProjects || 0)} />
                <SummaryMetric label="Total budget" value={totalsDisplay?.totalBudget} />
                <SummaryMetric label="Total actuals" value={totalsDisplay?.totalActuals} />
                <SummaryMetric label="Total balance" value={totalsDisplay?.totalBalance} />
              </div>
            ) : null
          }
          isEmpty={!statusBreakdown.length}
          emptyMessage="No status breakdown data available"
          status={status}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Status</TableHead>
                <TableHead className="text-right">Count</TableHead>
                <TableHead className="text-right">Budget</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {statusBreakdown.map((row, idx) => (
                <TableRow key={row.status || idx}>
                  <TableCell className="font-medium">{row.status}</TableCell>
                  <TableCell className="text-right">{row.count}</TableCell>
                  <TableCell className="text-right">{row.budget_display || row.budget}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DynamicTableCard>
      )}

      {/* Department Budgets */}
      {departmentBudgets.length > 0 && (
        <DynamicTableCard
          title="Department allocation snapshot"
          description="Budget allocation by department"
          isEmpty={!departmentBudgets.length}
          emptyMessage="No department budget data available"
          status={status}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Department</TableHead>
                <TableHead className="text-right">Projects</TableHead>
                <TableHead className="text-right">Budget</TableHead>
                <TableHead className="text-right">Actuals</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departmentBudgets.map((row, idx) => (
                <TableRow key={row.department || idx}>
                  <TableCell className="font-medium">{row.department}</TableCell>
                  <TableCell className="text-right">{row.count}</TableCell>
                  <TableCell className="text-right">{row.budget_display || row.budget}</TableCell>
                  <TableCell className="text-right">{row.actuals_display || row.actuals}</TableCell>
                  <TableCell className="text-right">{row.balance_display || row.balance}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DynamicTableCard>
      )}

      {!hasData && (
        <div className="p-4 text-center text-muted-foreground">
          <p>No AOP project status data available.</p>
        </div>
      )}
    </div>
  );
});

