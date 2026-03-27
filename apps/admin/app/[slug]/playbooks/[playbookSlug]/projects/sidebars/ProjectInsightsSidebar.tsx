'use client';

import {
  Card,
  Badge,
  MetricCard,
  cn,
  linearTokens,
  Loading,
} from '@synteraiq/design-system';
import {
  AlertCircle,
  Building2,
  BarChart3,
  Activity,
  IndianRupee,
  CheckCircle,
  Clock,
  Pause,
  TrendingUp,
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { useFetchProjectInsights } from '@/src/features/playbooks/capex/projects/api/useFetchProjectInsights';
import { formatInrCrL } from '@/src/features/playbooks/capex/projects/utils/inrCrLFormat';

export function ProjectInsightsSidebar() {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  // Fetch insights from backend API
  const { data: insights, isLoading, error } = useFetchProjectInsights({
    playbookSlug,
    workspaceSlug
  });

  if (isLoading) {
    return (
      <div className={linearTokens.sidebar.container}>
        <div className="flex items-center justify-center h-full">
          <Loading size="sm" />
        </div>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className={linearTokens.sidebar.container}>
        <div className="flex flex-col items-center justify-center h-full text-center">
          <AlertCircle className="h-8 w-8 text-muted-foreground/40 mb-2" />
          <p className="text-sm text-muted-foreground">Failed to load insights</p>
        </div>
      </div>
    );
  }

  // Extract top departments (already sorted by backend)
  const topDepartments = insights.department_budgets.slice(0, 5);

  return (
    <div className={linearTokens.sidebar.container}>
      {/* Budget Overview */}
      <div className={linearTokens.sidebar.metricCard.base}>
        <div className={linearTokens.sidebar.metricCard.header}>
          <span className={linearTokens.sidebar.metricCard.label}>Total Budget</span>
          <IndianRupee className={linearTokens.sidebar.metricCard.icon} />
        </div>
        <p className={linearTokens.sidebar.metricCard.value}>
          {formatInrCrL(insights.total_budget)}
        </p>
        <p className={linearTokens.sidebar.metricCard.subtext}>
          {insights.total_projects} {insights.total_projects === 1 ? 'project' : 'projects'}
        </p>
      </div>

      {/* Project Status Breakdown */}
      {insights.status_breakdown.length > 0 && (
        <div className="space-y-2">
          <h3 className={linearTokens.sidebar.section.header}>By Status</h3>
          <div className="grid grid-cols-2 gap-2">
            {insights.status_breakdown.slice(0, 4).map((status) => (
              <div key={status.status} className={linearTokens.sidebar.metricCard.base}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                    {status.status_label}
                  </span>
                </div>
                <p className="text-xl font-semibold text-foreground">{status.count}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {formatInrCrL(status.budget)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={linearTokens.sidebar.section.divider} />

      {/* Top Departments */}
      <div>
        <h3 className={linearTokens.sidebar.section.header}>Top Departments</h3>
        <div className="space-y-1.5">
          {topDepartments.length > 0 ? topDepartments.map((dept) => (
            <div
              key={dept.department_name}
              className="flex items-center justify-between p-2 rounded hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {dept.department_name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {dept.project_count} {dept.project_count === 1 ? 'project' : 'projects'}
                </p>
              </div>
              <span className="text-sm font-semibold text-foreground ml-2">
                {formatInrCrL(dept.budget)}
              </span>
            </div>
          )) : (
            <div className={linearTokens.state.empty.container}>
              <Building2 className={linearTokens.state.empty.icon} />
              <p className={linearTokens.state.empty.description}>No departments found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}