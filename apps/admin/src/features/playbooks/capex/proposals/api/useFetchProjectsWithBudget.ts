/**
 * Fetch Projects with Budget API Hook
 *
 * Fetches projects from the regular /projects endpoint and filters to only
 * those with available budget > 0 for cross-utilization.
 *
 * Uses the standard /projects endpoint to ensure consistent budget calculations.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface ProjectWithBudget {
  id: string;
  name: string;  // Regular /projects endpoint uses 'name' not 'project_name'
  project_no: string;
  total_available: number;  // Regular endpoint uses total_available
  total_allocated: number;  // Regular endpoint uses total_allocated
  total_reserved: number;   // Regular endpoint uses total_reserved
  // Display fields (backend formatted)
  total_available_display: string;  // Regular endpoint uses total_available_display
  total_allocated_display: string;  // Regular endpoint uses total_allocated_display
  total_reserved_display: string;   // Regular endpoint uses total_reserved_display
  // Year-specific budget fields (populated when fiscal_year filter is applied)
  fiscal_year_filter?: number;
  fiscal_year_available?: number;
  fiscal_year_available_display?: string;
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
      // Build query params using regular /projects endpoint
      const params = new URLSearchParams({
        fiscal_year: fiscal_year.toString(),
        default_to_current_fy: 'true',  // Ensure fiscal year specific budget fields are populated
        page: '1',
        page_size: '100',  // Max allowed by backend
      });

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        params.append('workspace_slug', workspaceSlug);
      }

      if (department_id) {
        params.append('department_id', department_id);
      }

      // Use regular /projects endpoint which has all budget fields
      const url = `/playbooks/${playbookSlug}/aop/projects?${params.toString()}`;

      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch projects with budget: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Filter to only projects with available budget > 0 on the client side
      // Use fiscal year specific budget (falls back to total_available for backward compatibility)
      const allProjects = data.data.items as ProjectWithBudget[];
      return allProjects.filter(p => (p.fiscal_year_available ?? p.total_available) > 0);
    },
    enabled: enabled && !!fiscal_year, // Only require fiscal_year, department_id is optional
    staleTime: 60 * 1000, // Cache for 1 minute
    retry: false,
  });
};

