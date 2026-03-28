'use client';

import { MetricCard } from '@synteraiq/design-system';
import { Activity, CheckCircle, Clock, Loader2, TrendingUp } from 'lucide-react';
import { formatInrCrL } from '@/src/features/playbooks/capex/projects/utils/inrCrLFormat';
import { useCapexPortfolioInsights } from '@/src/features/playbooks/capex/projects/hooks/useCapexPortfolioInsights';

type Props = {
  /** Which FY the four top cards reflect; null uses playbook current FY. */
  highlightFiscalYear: number | null;
};

export function ProjectPortfolioSummaryStrip({ highlightFiscalYear }: Props) {
  const {
    projectPortfolioAllYears: allPortfolio,
    projectPortfolioFy: fyPortfolio,
    isLoadingProjectPortfolio,
    currentYear,
  } = useCapexPortfolioInsights(highlightFiscalYear);

  const fyBudget = fyPortfolio?.total_budget ?? 0;
  const fyAllocated = fyPortfolio?.total_allocated ?? 0;
  const fyReserved = fyPortfolio?.total_reserved ?? 0;
  const fyAvailable = fyPortfolio?.total_available ?? 0;

  return (
    <div className="space-y-3 mb-4">
      <div>
        {isLoadingProjectPortfolio ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground py-4">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading portfolio from projects…
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <MetricCard
              title="FY planned (AOP)"
              value={formatInrCrL(fyPortfolio?.total_budget)}
              icon={TrendingUp}
              color="info"
              subtext={currentYear != null ? `FY ${currentYear}` : 'Fiscal year'}
              className="border border-border/60"
            />
            <MetricCard
              title="Allocated (AOP)"
              value={formatInrCrL(fyPortfolio?.total_allocated)}
              icon={CheckCircle}
              color="success"
              progress={{
                value: fyBudget > 0 ? (fyAllocated / fyBudget) * 100 : 0,
                color: '#10b981',
              }}
              className="border border-border/60"
            />
            <MetricCard
              title="Reserved (AOP)"
              value={formatInrCrL(fyPortfolio?.total_reserved)}
              icon={Clock}
              color="warning"
              progress={{
                value: fyBudget > 0 ? (fyReserved / fyBudget) * 100 : 0,
                color: '#f59e0b',
              }}
              className="border border-border/60"
            />
            <MetricCard
              title="Available (AOP)"
              value={formatInrCrL(fyPortfolio?.total_available)}
              icon={Activity}
              color="default"
              badge={{
                text: fyBudget > 0 ? `${((fyAvailable / fyBudget) * 100).toFixed(0)}%` : '0%',
                color: fyAvailable > 0 ? '#16a34a' : '#dc2626',
              }}
              className="border border-border/60"
            />
          </div>
        )}
      </div>

      <div className="rounded-lg border border-dashed border-border/80 bg-muted/20 px-3 py-2.5">
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">
          All fiscal years (AOP projects)
        </p>
        {isLoadingProjectPortfolio ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground py-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Loading…
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-2 text-xs">
            <div>
              <span className="text-muted-foreground block">Total planned</span>
              <span className="font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                {formatInrCrL(allPortfolio?.total_budget)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block">Allocated</span>
              <span className="font-semibold tabular-nums text-green-700 dark:text-green-400">
                {formatInrCrL(allPortfolio?.total_allocated)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block">Reserved</span>
              <span className="font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                {formatInrCrL(allPortfolio?.total_reserved)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block">Available</span>
              <span className="font-semibold tabular-nums text-foreground">
                {formatInrCrL(allPortfolio?.total_available)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
