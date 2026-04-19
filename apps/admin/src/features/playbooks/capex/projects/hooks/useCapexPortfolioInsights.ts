'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useAccessibleDepartments } from '@/src/features/platform/auth/hooks/useAccessibleDepartments';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { useFetchProjectInsights } from '@/src/features/playbooks/capex/projects/api/useFetchProjectInsights';

/**
 * AOP portfolio aggregates for the Projects page summary strip — same scoping rules as
 * {@link BudgetIQContext} (admin: all; one dept: departmentId; multiple: departmentIds).
 */
export function useCapexPortfolioInsights(fiscalYearHighlight: number | null) {
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as { workspaceSlug?: string }).workspaceSlug;
  const { departmentIds, isAdmin, isLoading: deptLoading } = useAccessibleDepartments();
  const { playbook } = usePlaybookFromRoute();
  const fiscalYears = useMemo(() => playbook?.fiscal_years || [], [playbook?.fiscal_years]);

  const insightsDeptParams = useMemo(() => {
    if (deptLoading) {
      return {
        departmentId: undefined as string | undefined,
        departmentIds: undefined as string[] | undefined,
      };
    }
    if (isAdmin) return { departmentId: undefined, departmentIds: undefined };
    if (departmentIds.length === 1) {
      return { departmentId: departmentIds[0], departmentIds: undefined };
    }
    if (departmentIds.length > 1) {
      return { departmentId: undefined, departmentIds: [...departmentIds] };
    }
    return { departmentId: undefined, departmentIds: undefined };
  }, [deptLoading, isAdmin, departmentIds]);

  const fyForPortfolio =
    fiscalYearHighlight ?? playbook?.current_fiscal_year ?? fiscalYears[0] ?? null;

  const { data: projectPortfolioAllYears, isLoading: loadingInsightsAll } =
    useFetchProjectInsights({
      playbookSlug,
      workspaceSlug,
      departmentId: insightsDeptParams.departmentId,
      departmentIds: insightsDeptParams.departmentIds,
      excludeDraft: true,
      enabled: !deptLoading,
    });

  const { data: projectPortfolioFy, isLoading: loadingInsightsFy } = useFetchProjectInsights({
    playbookSlug,
    workspaceSlug,
    departmentId: insightsDeptParams.departmentId,
    departmentIds: insightsDeptParams.departmentIds,
    fiscal_year: fyForPortfolio ?? undefined,
    excludeDraft: true,
    enabled: !deptLoading && fyForPortfolio != null,
  });

  const isLoadingProjectPortfolio =
    deptLoading || loadingInsightsAll || (fyForPortfolio != null && loadingInsightsFy);

  return {
    projectPortfolioAllYears,
    projectPortfolioFy,
    isLoadingProjectPortfolio,
    currentYear: fyForPortfolio,
    fiscalYears,
  };
}
