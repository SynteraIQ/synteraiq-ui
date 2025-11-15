import { memo, useMemo } from 'react';

import { formatCurrency } from '@/src/shared/utils/format';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@synteraiq/design-system';

import { DynamicTableCard } from '../common/DynamicTableCard';
import type { DepartmentBudgetSummaryProps } from './DepartmentBudgetSummary.types';

export const DepartmentBudgetSummary = memo(function DepartmentBudgetSummary({
  data,
  totals,
  className,
  status,
}: DepartmentBudgetSummaryProps) {
  const rows = data ?? [];

  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => b.total_budget - a.total_budget),
    [rows],
  );

  const totalsDisplay = useMemo(() => {
    if (!totals) {
      return null;
    }
    return {
      totalBudget: totals.total_budget ? formatCurrency(totals.total_budget) : undefined,
      totalAllocated: totals.total_allocated ? formatCurrency(totals.total_allocated) : undefined,
      totalReserved: totals.total_reserved ? formatCurrency(totals.total_reserved) : undefined,
      totalAvailable: totals.total_available ? formatCurrency(totals.total_available) : undefined,
    };
  }, [totals]);

  const showTotals = status?.state !== 'loading' && totalsDisplay;

  return (
    <DynamicTableCard
      className={className}
      title="Department budget summary"
      description={showTotals ? undefined : 'Budget data for each department'}
      headerRight={
        showTotals ? (
          <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
            <SummaryMetric label="Total budget" value={totalsDisplay?.totalBudget} />
            <SummaryMetric label="Allocated" value={totalsDisplay?.totalAllocated} />
            <SummaryMetric label="Reserved" value={totalsDisplay?.totalReserved} />
            <SummaryMetric label="Available" value={totalsDisplay?.totalAvailable} />
          </div>
        ) : null
      }
      isEmpty={!rows.length}
      emptyMessage={
        <div className="space-y-1">
          <p>No department allocations found.</p>
          <p className="text-xs">Ask for a different fiscal year or verify budget uploads.</p>
        </div>
      }
      status={status}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[200px]">Department</TableHead>
            <TableHead>Budget</TableHead>
            <TableHead>Allocated</TableHead>
            <TableHead>Reserved</TableHead>
            <TableHead>Available</TableHead>
            <TableHead className="text-right">Allocations</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedRows.map((row) => (
            <TableRow key={row.department_name}>
              <TableCell className="font-medium">{row.department_name}</TableCell>
              <TableCell>{row.total_budget_display ?? formatCurrency(row.total_budget)}</TableCell>
              <TableCell>{row.allocated_display ?? formatCurrency(row.allocated_amount)}</TableCell>
              <TableCell>{row.reserved_display ?? formatCurrency(row.reserved)}</TableCell>
              <TableCell>{row.available_display ?? formatCurrency(row.available_budget)}</TableCell>
              <TableCell className="text-right text-muted-foreground">{row.allocation_count}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </DynamicTableCard>
  );
});

function SummaryMetric({ label, value }: { label: string; value?: string }) {
  if (!value) {
    return null;
  }

  return (
    <div className="flex flex-col">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

