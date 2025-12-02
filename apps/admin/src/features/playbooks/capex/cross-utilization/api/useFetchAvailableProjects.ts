/**
 * useFetchAvailableProjects Hook
 *
 * Fetches available AOP projects with budget for cross-utilization allocation.
 * Returns projects grouped by department for consistent UI across all resolver types.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface AvailableProject {
  id: string;
  project_name: string;
  project_no: string;
  available_budget: number;
  available_budget_display: string;
}

export interface DepartmentWithProjects {
  id: string;
  name: string;
  code: string;
  total_available: number;
  total_available_display: string;
  projects: AvailableProject[];
}

export interface AvailableProjectsFilters {
  fiscal_year: number;
  department_id?: string;
  min_available?: number;
}

interface UseFetchAvailableProjectsOptions {
  filters: AvailableProjectsFilters;
  enabled?: boolean;
}

interface GroupedProjectsResponse {
  success: boolean;
  data: {
    departments: DepartmentWithProjects[];
  };
  message?: string;
}

export const useFetchAvailableProjects = (
  options: UseFetchAvailableProjectsOptions
) => {
  const { filters, enabled = true } = options;

  return useQuery({
    queryKey: ['available-projects-grouped', filters.department_id, filters.fiscal_year, filters.min_available],
    queryFn: async () => {
      const params = new URLSearchParams();

      params.append('fiscal_year', filters.fiscal_year.toString());
      if (filters.department_id) params.append('department_id', filters.department_id);
      if (filters.min_available !== undefined) params.append('min_available', filters.min_available.toString());

      const queryString = params.toString();
      const url = `/playbooks/capex/budget/projects/available-grouped${queryString ? `?${queryString}` : ''}`;

      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch available projects');
      }

      const result: GroupedProjectsResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch available projects');
      }

      return result.data.departments;
    },
    enabled: enabled && !!filters.fiscal_year,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};
