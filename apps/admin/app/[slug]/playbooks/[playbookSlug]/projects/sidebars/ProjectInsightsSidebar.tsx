'use client';

import { linearTokens } from '@synteraiq/design-system';
import { Activity, BarChart3, Building2, Loader2, PieChart } from 'lucide-react';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { useCapexPortfolioInsights } from '@/src/features/playbooks/capex/projects/hooks/useCapexPortfolioInsights';

export function ProjectInsightsSidebar() {
  const { playbook } = usePlaybookFromRoute();
  const highlightFy = playbook?.current_fiscal_year ?? null;
  const {
    projectPortfolioAllYears: allYears,
    projectPortfolioFy: fy,
    isLoadingProjectPortfolio,
    currentYear,
  } = useCapexPortfolioInsights(highlightFy);

  const data = fy ?? allYears;
  const statusRows = data?.status_breakdown ?? [];
  const deptRows = data?.department_budgets ?? [];

  return (
    <div className={linearTokens.sidebar.container}>
      <div className="space-y-1 mb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Portfolio insights</span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          {currentYear != null
            ? `Aggregates for FY ${currentYear} (and all-years totals where noted)`
            : 'AOP project aggregates for your access scope'}
        </p>
      </div>

      {isLoadingProjectPortfolio ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground py-8 justify-center">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading insights…
        </div>
      ) : !data ? (
        <p className="text-xs text-muted-foreground py-6 text-center">No insights data.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className={linearTokens.sidebar.metricCard.label}>Projects</span>
                <PieChart className={linearTokens.sidebar.metricCard.icon} />
              </div>
              <p className={linearTokens.sidebar.metricCard.value}>{data.total_projects}</p>
            </div>
            <div className={linearTokens.sidebar.metricCard.base}>
              <div className="flex items-center justify-between mb-1">
                <span className={linearTokens.sidebar.metricCard.label}>Budget</span>
                <Activity className={linearTokens.sidebar.metricCard.icon} />
              </div>
              <p className={`${linearTokens.sidebar.metricCard.value} text-sm`}>
                {data.total_budget_display}
              </p>
            </div>
            <div className={linearTokens.sidebar.metricCard.base}>
              <span className={linearTokens.sidebar.metricCard.label}>Actuals</span>
              <p className="text-sm font-semibold text-foreground mt-1">
                {data.total_actuals_display}
              </p>
            </div>
            <div className={linearTokens.sidebar.metricCard.base}>
              <span className={linearTokens.sidebar.metricCard.label}>Available</span>
              <p className="text-sm font-semibold text-foreground mt-1">
                {data.total_available_display}
              </p>
            </div>
          </div>

          <div className={linearTokens.sidebar.section.divider} />

          {statusRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <PieChart className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  By status
                </span>
              </div>
              <div className="space-y-1.5">
                {statusRows.map((row, idx) => (
                  <div
                    key={row.status || idx}
                    className="flex items-center justify-between text-xs border border-border/50 rounded-md px-2 py-1.5"
                  >
                    <span className="text-foreground truncate pr-2">
                      {row.status_label || row.status}
                    </span>
                    <span className="text-muted-foreground tabular-nums">{row.count}</span>
                    <span className="text-foreground tabular-nums shrink-0">
                      {row.budget_display}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {statusRows.length > 0 && deptRows.length > 0 && (
            <div className={linearTokens.sidebar.section.divider} />
          )}

          {deptRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  By department
                </span>
              </div>
              <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-0.5">
                {deptRows.map((row, idx) => (
                  <div
                    key={row.department_name || idx}
                    className="border border-border/50 rounded-md px-2 py-1.5 text-xs space-y-0.5"
                  >
                    <div className="font-medium text-foreground truncate">{row.department_name}</div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>{row.project_count} projects</span>
                      <span>{row.budget_display}</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>Actuals {row.actuals_display}</span>
                      <span>Bal. {row.balance_display}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {statusRows.length === 0 && deptRows.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">
              No status or department breakdown for this scope.
            </p>
          )}
        </>
      )}
    </div>
  );
}
