import { useQuery } from '@tanstack/react-query';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface DepartmentBudgetBreakdownParams {
  fiscal_year: number;
  min_budget?: number;
  max_budget?: number;
  sort_by?: 'total_budget' | 'allocated' | 'available' | 'utilization';
  sort_order?: 'asc' | 'desc';
  limit?: number;
}

export interface DepartmentBudgetRow {
  department_id?: string;
  department_name: string;
  total_budget: number;
  total_budget_display: string;
  allocated_amount: number;
  allocated_display: string;
  reserved: number;
  reserved_display: string;
  available_budget: number;
  available_display: string;
  utilization_percentage: number;
  allocation_count: number;
}

export interface DepartmentBudgetBreakdownResponse {
  success: boolean;
  data: DepartmentBudgetRow[];
  meta: {
    totals: {
      total_budget: number;
      total_budget_display: string;
      total_allocated: number;
      total_allocated_display: string;
      total_reserved: number;
      total_reserved_display: string;
      total_available: number;
      total_available_display: string;
      currency: string;
    };
    department_count: number;
    fiscal_year: number;
    filters: {
      min_budget?: number;
      max_budget?: number;
      sort_by: string;
      sort_order: string;
    };
  };
  message?: string;
}

/**
 * Fetch department-level budget breakdown with rankings
 */
export const useFetchDepartmentBreakdown = (params: DepartmentBudgetBreakdownParams) => {
  const { playbookSlug } = usePlaybookFromRoute();

  return useQuery<DepartmentBudgetBreakdownResponse>({
    queryKey: ['budget', 'analytics', 'departments', 'breakdown', playbookSlug, params],
    queryFn: async () => {
      if (!playbookSlug) {
        throw new Error('No playbook slug available');
      }

      const queryParams = new URLSearchParams({
        fiscal_year: String(params.fiscal_year),
      });

      if (params.min_budget !== undefined) {
        queryParams.append('min_budget', String(params.min_budget));
      }
      if (params.max_budget !== undefined) {
        queryParams.append('max_budget', String(params.max_budget));
      }
      if (params.sort_by) {
        queryParams.append('sort_by', params.sort_by);
      }
      if (params.sort_order) {
        queryParams.append('sort_order', params.sort_order);
      }
      if (params.limit) {
        queryParams.append('limit', String(params.limit));
      }

      const response = await fetchClient(
        `/playbooks/${playbookSlug}/budget/analytics/departments/breakdown?${queryParams.toString()}`,
        {
          authRequired: true,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch department budget breakdown');
      }

      const data = await response.json();
      return data;
    },
    enabled: !!playbookSlug && !!params.fiscal_year,
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};
