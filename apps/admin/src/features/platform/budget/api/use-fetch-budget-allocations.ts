import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { formatInrCrLFromLacs } from '@/src/features/playbooks/capex/projects/utils/inrCrLFormat';
import type { BudgetApiResponse, BudgetAllocations, AllocationQueryParams } from '../model/budget-types';

function sumTotalsFromAllocations(allocations: any[]) {
  return {
    total_budget: allocations.reduce((s, a) => s + (a.total_budget ?? a.total ?? 0), 0),
    total_allocated: allocations.reduce((s, a) => s + (a.total_allocated ?? a.allocated_amount ?? 0), 0),
    total_reserved: allocations.reduce((s, a) => s + (a.total_reserved ?? a.reserved ?? 0), 0),
    total_available: allocations.reduce((s, a) => s + (a.total_available ?? a.available_budget ?? 0), 0),
  };
}

/** Ensure each FY row has *_display strings derived from lakhs (decimal ₹ Cr). */
function enrichByFiscalYear(byFy: any): Record<string, any> {
  if (!byFy || typeof byFy !== 'object') return {};
  const out: Record<string, any> = {};
  for (const [k, row] of Object.entries(byFy)) {
    if (!row || typeof row !== 'object') continue;
    const r = row as any;
    const fb = r.total_budget ?? 0;
    const fa = r.total_allocated ?? 0;
    const fr = r.total_reserved ?? 0;
    const fav = r.total_available ?? 0;
    const fbAop = r.total_budget_aop_projects ?? 0;
    const fbNon = r.total_budget_non_project ?? 0;
    const faAop = r.total_allocated_aop_projects ?? 0;
    const faNon = r.total_allocated_non_project ?? 0;
    const frAop = r.total_reserved_aop_projects ?? 0;
    const frNon = r.total_reserved_non_project ?? 0;
    const favAop = r.total_available_aop_projects ?? 0;
    const favNon = r.total_available_non_project ?? 0;
    out[k] = {
      ...r,
      total_budget_display: formatInrCrLFromLacs(fb),
      total_allocated_display: formatInrCrLFromLacs(fa),
      total_reserved_display: formatInrCrLFromLacs(fr),
      total_available_display: formatInrCrLFromLacs(fav),
      total_budget_aop_projects_display: formatInrCrLFromLacs(fbAop),
      total_budget_non_project_display: formatInrCrLFromLacs(fbNon),
      total_allocated_aop_projects_display: formatInrCrLFromLacs(faAop),
      total_allocated_non_project_display: formatInrCrLFromLacs(faNon),
      total_reserved_aop_projects_display: formatInrCrLFromLacs(frAop),
      total_reserved_non_project_display: formatInrCrLFromLacs(frNon),
      total_available_aop_projects_display: formatInrCrLFromLacs(favAop),
      total_available_non_project_display: formatInrCrLFromLacs(favNon),
    };
  }
  return out;
}

/** Merge API summary with row-derived totals so *_display always has ₹ when numbers exist. */
function mergeBudgetSummary(apiSummary: any, allocationTotals: ReturnType<typeof sumTotalsFromAllocations>) {
  const s = apiSummary && typeof apiSummary === 'object' ? apiSummary : {};
  const tb = s.total_budget ?? allocationTotals.total_budget;
  const ta = s.total_allocated ?? allocationTotals.total_allocated;
  const tr = s.total_reserved ?? allocationTotals.total_reserved;
  const tav = s.total_available ?? allocationTotals.total_available;
  const tbAop = s.total_budget_aop_projects ?? 0;
  const tbNon = s.total_budget_non_project ?? 0;
  const taAop = s.total_allocated_aop_projects ?? 0;
  const taNon = s.total_allocated_non_project ?? 0;
  const trAop = s.total_reserved_aop_projects ?? 0;
  const trNon = s.total_reserved_non_project ?? 0;
  const tavAop = s.total_available_aop_projects ?? 0;
  const tavNon = s.total_available_non_project ?? 0;
  return {
    ...s,
    amount_unit: s.amount_unit ?? 'LACS',
    total_budget: tb,
    total_allocated: ta,
    total_reserved: tr,
    total_available: tav,
    total_budget_display: formatInrCrLFromLacs(tb),
    total_allocated_display: formatInrCrLFromLacs(ta),
    total_reserved_display: formatInrCrLFromLacs(tr),
    total_available_display: formatInrCrLFromLacs(tav),
    total_budget_aop_projects: tbAop,
    total_budget_non_project: tbNon,
    total_allocated_aop_projects: taAop,
    total_allocated_non_project: taNon,
    total_reserved_aop_projects: trAop,
    total_reserved_non_project: trNon,
    total_available_aop_projects: tavAop,
    total_available_non_project: tavNon,
    total_budget_aop_projects_display: formatInrCrLFromLacs(tbAop),
    total_budget_non_project_display: formatInrCrLFromLacs(tbNon),
    total_allocated_aop_projects_display: formatInrCrLFromLacs(taAop),
    total_allocated_non_project_display: formatInrCrLFromLacs(taNon),
    total_reserved_aop_projects_display: formatInrCrLFromLacs(trAop),
    total_reserved_non_project_display: formatInrCrLFromLacs(trNon),
    total_available_aop_projects_display: formatInrCrLFromLacs(tavAop),
    total_available_non_project_display: formatInrCrLFromLacs(tavNon),
    by_fiscal_year: enrichByFiscalYear(s.by_fiscal_year),
  };
}

export const useFetchBudgetAllocations = (params: AllocationQueryParams, playbookSlug: string = 'capex') => {
  return useQuery<BudgetAllocations>({
    queryKey: ['budget', 'allocations', playbookSlug, params],
    queryFn: async () => {
      const queryString = '?' + new URLSearchParams(
        Object.entries(params).filter(([_, v]) => v !== undefined)
          .reduce((acc, [k, v]) => ({ ...acc, [k]: String(v) }), {})
      ).toString();

      const response = await fetchClient(`/playbooks/${playbookSlug}/budget/allocations${queryString}`, {
        authRequired: true,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch budget allocations');
      }

      const apiResponse = await response.json();

      // Extract metadata from response
      const pagination = apiResponse.meta?.pagination;
      const summaryFromMeta = apiResponse.meta?.summary;
      const summaryFromData =
        typeof apiResponse.data === 'object' && apiResponse.data !== null && !Array.isArray(apiResponse.data)
          ? (apiResponse.data as any).summary
          : undefined;
      const summary = summaryFromMeta ?? summaryFromData;

      // Handle both response formats:
      // 1. Direct array: { data: [...] }
      // 2. Object with allocations: { data: { allocations: [...] } }
      const allocations = Array.isArray(apiResponse.data)
        ? apiResponse.data
        : apiResponse.data?.allocations || [];

      const allocationTotals = sumTotalsFromAllocations(allocations);
      const finalSummary = mergeBudgetSummary(summary, allocationTotals);

      return {
        allocations,
        total_count: pagination?.total || allocations.length,
        page: pagination?.page,
        page_size: pagination?.page_size,
        total_pages: pagination?.total_pages,
        has_next: pagination?.has_next,
        has_prev: pagination?.has_prev,
        summary: finalSummary,
      };
    },
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled: true, // Always enabled - fiscal_year is optional
  });
};
