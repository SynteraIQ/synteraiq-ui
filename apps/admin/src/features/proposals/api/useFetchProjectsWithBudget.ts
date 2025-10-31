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
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
  department_id?: string; // Optional - if not provided, fetches from ALL departments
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
  playbookSlug,
  workspaceSlug,
  department_id,
  fiscal_year,
  enabled = true
}: FetchProjectsParams) => {
  return useQuery<ProjectWithBudget[]>({
    queryKey: ['projects-with-budget', playbookSlug, workspaceSlug, department_id || 'all', fiscal_year],
    queryFn: async () => {
      // Build query params - if no department_id, fetch from all departments
      const params = new URLSearchParams({
        fiscal_year: fiscal_year.toString(),
        min_available: '0', // Show all projects, even with minimal budget
      });

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        params.append('workspace_slug', workspaceSlug);
      }

      if (department_id) {
        params.append('department_id', department_id);
      }

      // Build path-based URL: /playbooks/{playbook_slug}/budget/projects/available
      const url = `/playbooks/${playbookSlug}/budget/projects/available?${params.toString()}`;
      console.log('🔍 Fetching projects with budget:', { url, playbookSlug, workspaceSlug, department_id, fiscal_year });
      
      const response = await fetchClient(url);
      
      if (!response.ok) {
        const errorBody = await response.text();
        console.error('❌ Failed to fetch projects:', {
          status: response.status,
          statusText: response.statusText,
          body: errorBody,
          url: url
        });
        
        try {
          const errorJson = JSON.parse(errorBody);
          console.error('❌ Error details:', errorJson);
        } catch (e) {
          console.error('❌ Could not parse error response as JSON');
        }
        
        throw new Error(`Failed to fetch projects with budget: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Projects fetched:', {
        count: data.data?.length || 0,
        projects: data.data,
        rawResponse: data,
      });
      
      return data.data as ProjectWithBudget[];
    },
    enabled: enabled && !!fiscal_year, // Only require fiscal_year, department_id is optional
    staleTime: 60 * 1000, // Cache for 1 minute
    retry: false,
  });
};

