/**
 * Fetch Projects with Budget API Hook
 * 
 * Fetches projects that have available budget > 0 for cross-utilization.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

export interface ProjectWithBudget {
  id: string;
  project_name: string;
  project_no: string;
  available_budget: number;
  allocated_budget: number;
  spent_budget: number;
}

interface FetchProjectsParams {
  department_id: string;
  fiscal_year: number;
  enabled?: boolean;
}

/**
 * Hook to fetch projects with available budget for cross-utilization.
 * 
 * Used by initiator when selecting projects for internal cross-util.
 * Only returns projects where available_budget > 0.
 * 
 * @param params - Query parameters
 * @returns List of projects with budget info
 */
export const useFetchProjectsWithBudget = ({
  department_id,
  fiscal_year,
  enabled = true
}: FetchProjectsParams) => {
  return useQuery<ProjectWithBudget[]>({
    queryKey: ['projects-with-budget', department_id, fiscal_year],
    queryFn: async () => {
      const response = await fetchClient(
        `/finance/aop/projects/with-budget?department_id=${department_id}&fiscal_year=${fiscal_year}&min_available=0.01`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch projects with budget');
      }
      
      const data = await response.json();
      return data.data as ProjectWithBudget[];
    },
    enabled: enabled && !!department_id && !!fiscal_year,
    staleTime: 60 * 1000, // Cache for 1 minute
    retry: false,
  });
};

