import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface FetchProjectInsightsParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
  /** @deprecated Prefer departmentId */
  department?: string;
  /** Filter by single department UUID */
  departmentId?: string;
  /** Filter by multiple department UUIDs (matches Budget “my departments”) */
  departmentIds?: string[];
  status?: string;  // Filter by status
  /** When set, aggregates only this fiscal year’s AOP year rows per project */
  fiscal_year?: number;
  /** Omit draft projects from totals (dashboard “Planned (AOP)” metrics) */
  excludeDraft?: boolean;
  enabled?: boolean;  // Allow conditional fetching
}

export interface DepartmentBudget {
  department_name: string;
  budget: number;
  budget_display: string;  // Backend formatted
  actuals: number;
  actuals_display: string;  // Backend formatted
  balance: number;
  balance_display: string;  // Backend formatted
  project_count: number;
}

export interface StatusBreakdown {
  status: string;
  status_label: string;  // Backend formatted
  count: number;
  budget: number;
  budget_display: string;  // Backend formatted
}

export interface ProjectInsights {
  // Raw values
  total_projects: number;
  total_budget: number;
  total_actuals: number;
  total_balance: number;
  total_allocated: number;
  total_reserved: number;
  total_available: number;
  currency: string;

  // Display values (backend formatted)
  total_budget_display: string;
  total_actuals_display: string;
  total_balance_display: string;
  total_allocated_display: string;
  total_reserved_display: string;
  total_available_display: string;

  // Breakdowns (sorted, with display values)
  department_budgets: DepartmentBudget[];
  status_breakdown: StatusBreakdown[];
}

export const useFetchProjectInsights = (params: FetchProjectInsightsParams) => {
  const {
    playbookSlug,
    workspaceSlug,
    department,
    departmentId,
    departmentIds,
    status,
    fiscal_year,
    excludeDraft,
    enabled = true
  } = params;

  return useQuery<ProjectInsights>({
    queryKey: [
      'aop-project-insights',
      playbookSlug,
      workspaceSlug,
      department,
      departmentId,
      departmentIds,
      status,
      fiscal_year,
      excludeDraft,
    ],
    enabled,
    queryFn: async () => {
      const searchParams = new URLSearchParams();

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      // Add filters
      if (department) searchParams.set('department', department);
      if (departmentId) searchParams.set('department_id', departmentId);
      if (departmentIds?.length) {
        for (const id of departmentIds) {
          searchParams.append('department_ids', id);
        }
      }
      if (status) searchParams.set('status', status);
      if (fiscal_year) searchParams.set('fiscal_year', fiscal_year.toString());
      if (excludeDraft) searchParams.set('exclude_draft', 'true');

      // Build path-based URL: /playbooks/{playbook_slug}/aop/projects/insights
      const url = `/playbooks/${playbookSlug}/aop/projects/insights?${searchParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch project insights');
      }

      const result = await response.json();

      const d = result.data as ProjectInsights;
      return {
        ...d,
        total_allocated: d.total_allocated ?? 0,
        total_reserved: d.total_reserved ?? 0,
        total_available: d.total_available ?? 0,
        total_allocated_display: d.total_allocated_display ?? '₹0',
        total_reserved_display: d.total_reserved_display ?? '₹0',
        total_available_display: d.total_available_display ?? '₹0',
      };
    },
    staleTime: 60 * 1000, // Consider data fresh for 60 seconds
  });
};
