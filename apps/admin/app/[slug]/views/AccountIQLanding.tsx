'use client';

import React from 'react';
import Link from 'next/link';
import { IQPanelView, PlaybookIcon, getPlaybookColors, playbookTokens } from '@synteraiq/design-system';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useAccessibleDepartments } from '@/src/features/platform/auth/hooks/useAccessibleDepartments';
import { useFetchBudgetAllocations } from '@/src/features/platform/budget/api/use-fetch-budget-allocations';

interface AccountIQLandingProps {
  accountSlug: string;
}

export const AccountIQLanding = ({ accountSlug }: AccountIQLandingProps) => {
  const { user } = useAuth();
  const { departmentIds, isAdmin } = useAccessibleDepartments();
  const { data: budgetData, isLoading: budgetLoading } = useFetchBudgetAllocations({
    page: 1,
    page_size: 1,
  });
  const summary = budgetData?.summary;
  const utilizationPct = summary && summary.total_budget > 0
    ? Math.round((summary.total_allocated / summary.total_budget) * 100)
    : 0;

  return (
    <IQPanelView>
      {/* Dashboard Content */}
      <div className={`${playbookTokens.spacing.page.padding} ${playbookTokens.spacing.page.gap} ${playbookTokens.spacing.page.maxWidth}`}>

        {/* Welcome Section */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-foreground">
            Welcome back, {user?.first_name || 'User'}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your AI-powered workspace for intelligent automation
          </p>
        </div>

        {/* AI Assistants */}
        <div className="mb-8">
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Assistants</h2>
          </div>
          <div className="grid gap-3 grid-cols-1 md:grid-cols-3">
            {/* CapEx - link to Projects (portfolio + grid; department-scoped summary via allocations fetch) */}
            {(() => {
              const colors = getPlaybookColors('capex');
              return (
                <Link href={`/${accountSlug}/playbooks/capex/projects`}>
                  <div
                    className="p-3 rounded-lg border bg-card hover:bg-muted/30 transition-colors cursor-pointer"
                    style={{ borderColor: `${colors.hex}40` }}
                  >
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="p-1.5 rounded-md" style={{ backgroundColor: `${colors.hex}15` }}>
                        <span style={{ color: colors.hex }}>
                          <PlaybookIcon name="trending-up" className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-foreground">AI CapEx Assistant</h3>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Budget</span>
                        <span className="font-semibold">{summary?.total_budget_display ?? '—'}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Available</span>
                        <span className="font-semibold text-green-600">{summary?.total_available_display ?? '—'}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })()}

            {/* Field Operations */}
            {(() => {
              const colors = getPlaybookColors('field');
              return (
                <div
                  className="p-3 rounded-lg border bg-card"
                  style={{ borderColor: `${colors.hex}40` }}
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-1.5 rounded-md" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="map-pin" className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-foreground">AI Field Engineer</h3>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Projects</span>
                      <span className="font-semibold">8</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Documents</span>
                      <span className="font-semibold">47</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Knowledge */}
            {(() => {
              const colors = getPlaybookColors('knowledge');
              return (
                <div
                  className="p-3 rounded-lg border bg-card"
                  style={{ borderColor: `${colors.hex}40` }}
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-1.5 rounded-md" style={{ backgroundColor: `${colors.hex}15` }}>
                      <span style={{ color: colors.hex }}>
                        <PlaybookIcon name="book-open" className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-foreground">AI Governed Knowledge</h3>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Documents</span>
                      <span className="font-semibold">156</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Queries</span>
                      <span className="font-semibold">342</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* AI Insights */}
        <div>
          <div className="mb-3">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Insights</h2>
          </div>

          <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {/* Budget Utilization - real summary scoped to user's department(s) */}
            <Link href={`/${accountSlug}/playbooks/capex/projects`}>
              <div className="p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors cursor-pointer">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-md bg-blue-500/10">
                    <svg className="h-3.5 w-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-semibold text-foreground mb-1">
                      Budget Utilization {!isAdmin && departmentIds.length > 0 ? '(Your departments)' : ''}
                    </h3>
                    <p className="text-xs text-muted-foreground mb-2">
                      {budgetLoading
                        ? 'Loading…'
                        : summary
                          ? `CapEx budget at ${utilizationPct}% utilized`
                          : 'No budget data'}
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all"
                          style={{ width: `${Math.min(100, utilizationPct)}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-blue-500">{utilizationPct}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>

            {/* Approval Bottleneck */}
            <div className="p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors cursor-pointer">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-md bg-amber-500/10">
                  <svg className="h-3.5 w-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-semibold text-foreground mb-1">Approval Bottleneck</h3>
                  <p className="text-xs text-muted-foreground">
                    2 proposals delayed at GM approval
                  </p>
                </div>
              </div>
            </div>

            {/* Recommended Actions */}
            <div className="p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors cursor-pointer">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-md bg-green-500/10">
                  <svg className="h-3.5 w-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-semibold text-foreground mb-1">Recommended Actions</h3>
                  <p className="text-xs text-muted-foreground">
                    3 proposals ready for bulk approval
                  </p>
                </div>
              </div>
            </div>

            {/* Trend Analysis */}
            <div className="p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-md bg-purple-500/10">
                  <svg className="h-3.5 w-3.5 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-semibold text-foreground mb-1">Proposal Trends</h3>
                  <p className="text-xs text-muted-foreground">
                    23% increase in submissions this month
                  </p>
                </div>
              </div>
            </div>

            {/* Cross-Utilization Alert */}
            <div className="p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors cursor-pointer">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-md bg-orange-500/10">
                  <svg className="h-3.5 w-3.5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-semibold text-foreground mb-1">Cross-Utilization</h3>
                  <p className="text-xs text-muted-foreground">
                    ₹4.2L available for internal transfers
                  </p>
                </div>
              </div>
            </div>

            {/* Compliance Status */}
            <div className="p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors">
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 rounded-md bg-emerald-500/10">
                  <svg className="h-3.5 w-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-semibold text-foreground mb-1">Compliance Status</h3>
                  <p className="text-xs text-muted-foreground">
                    All workflows meeting SLA targets
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </IQPanelView>
  );
};