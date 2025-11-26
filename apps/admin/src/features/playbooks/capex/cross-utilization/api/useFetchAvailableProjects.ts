/**
 * useFetchAvailableProjects Hook
 *
 * Fetches available AOP projects with budget for cross-utilization allocation.
 * Used in the Approve & Allocate dialog to show projects HOD can allocate from.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import type { AvailableProject, AvailableProjectsFilters } from '../model/types';

interface UseFetchAvailableProjectsOptions {
  filters: AvailableProjectsFilters;
  enabled?: boolean;
}

interface AvailableProjectsResponse {
  success: boolean;
  data: AvailableProject[];
  message?: string;
}

export const useFetchAvailableProjects = (
  options: UseFetchAvailableProjectsOptions
) => {
  const { filters, enabled = true } = options;

  return useQuery({
    queryKey: ['available-projects', filters.department_id, filters.fiscal_year, filters.min_available],
    queryFn: async () => {
      const params = new URLSearchParams();

      params.append('fiscal_year', filters.fiscal_year.toString());
      if (filters.department_id) params.append('department_id', filters.department_id);
      if (filters.min_available !== undefined) params.append('min_available', filters.min_available.toString());

      const queryString = params.toString();
      const url = `/playbooks/capex/budget/projects/available${queryString ? `?${queryString}` : ''}`;

      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch available projects');
      }

      const result: AvailableProjectsResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch available projects');
      }

      return result.data;
    },
    enabled: enabled && !!filters.fiscal_year,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};
