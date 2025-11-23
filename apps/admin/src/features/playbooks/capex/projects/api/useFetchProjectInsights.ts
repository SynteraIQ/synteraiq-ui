import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface FetchProjectInsightsParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
  department?: string;  // Filter by department
  status?: string;  // Filter by status
  fiscal_year?: number;  // Filter by fiscal year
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
  currency: string;

  // Display values (backend formatted)
  total_budget_display: string;
  total_actuals_display: string;
  total_balance_display: string;

  // Breakdowns (sorted, with display values)
  department_budgets: DepartmentBudget[];
  status_breakdown: StatusBreakdown[];
}

export const useFetchProjectInsights = (params: FetchProjectInsightsParams) => {
  const {
    playbookSlug,
    workspaceSlug,
    department,
    status,
    fiscal_year,
    enabled = true
  } = params;

  return useQuery<ProjectInsights>({
    queryKey: ['aop-project-insights', playbookSlug, workspaceSlug, department, status, fiscal_year],
    enabled,
    queryFn: async () => {
      const searchParams = new URLSearchParams();

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      // Add filters
      if (department) searchParams.set('department', department);
      if (status) searchParams.set('status', status);
      if (fiscal_year) searchParams.set('fiscal_year', fiscal_year.toString());

      // Build path-based URL: /playbooks/{playbook_slug}/aop/projects/insights
      const url = `/playbooks/${playbookSlug}/aop/projects/insights?${searchParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch project insights');
      }

      const result = await response.json();

      // Backend returns formatted data directly
      return result.data as ProjectInsights;
    },
    staleTime: 60 * 1000, // Consider data fresh for 60 seconds
  });
};
