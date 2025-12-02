/**
 * Project Budget API Hook
 * 
 * Fetches budget information for project(s) using the consolidated budget API.
 * Uses AOPProjectYear as source of truth (planned - allocated - reserved = available).
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface ProjectBudgetInfo {
  project_id: string;
  total_budget: number;
  total_budget_display: string;
  current_fiscal_year: number;
  current_year: {
    planned: number;
    planned_display: string;
    available: number;  // planned - allocated - reserved
    available_display: string;
    allocated: number;
    allocated_display: string;
    reserved: number;
    reserved_display: string;
    committed: number;  // allocated + reserved
    committed_display: string;
  };
}

interface UseProjectBudgetParams {
  playbookSlug?: string;  // Optional, defaults to 'capex'
  project_id?: string;
  department_id?: string;
  category?: string;
  fiscal_year?: number;
  enabled?: boolean;
}

/**
 * Hook to fetch budget information for project(s).
 * 
 * Supports:
 * - Single project: project_id provided
 * - Multiple projects: department_id or category provided
 * - Always includes current fiscal year data
 * 
 * @param params - Budget query parameters
 * @returns Project budget info (single or array based on params)
 */
export const useProjectBudget = (params: UseProjectBudgetParams) => {
  const {
    playbookSlug = 'capex',  // Default to 'capex' for backward compatibility
    project_id,
    department_id,
    category,
    fiscal_year,
    enabled = true
  } = params;

  return useQuery<ProjectBudgetInfo | ProjectBudgetInfo[]>({
    queryKey: ['project-budget', playbookSlug, project_id, department_id, category, fiscal_year],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      if (project_id) {
        searchParams.set('project_id', project_id);
      }
      if (department_id) {
        searchParams.set('department_id', department_id);
      }
      if (category) {
        searchParams.set('category', category);
      }
      if (fiscal_year) {
        searchParams.set('fiscal_year', fiscal_year.toString());
      }

      const url = `/playbooks/${playbookSlug}/budget/project-budget?${searchParams.toString()}`;
      const response = await fetchClient(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch project budget information');
      }
      
      const data = await response.json();
      return data.data as ProjectBudgetInfo | ProjectBudgetInfo[];
    },
    enabled: enabled && (!!project_id || !!department_id || !!category),
    staleTime: 30 * 1000, // Cache for 30 seconds
    retry: false,
  });
};
