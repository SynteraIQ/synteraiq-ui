import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { AopProject } from '@/src/features/playbooks/capex/projects/model/types';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';

interface FetchProjectsParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
  page?: number;
  page_size?: number;
  status?: string;
  priority?: string;
  type?: string;
  department_id?: string;  // UUID as string
  search?: string;
  sort_by?: string;  // Sort field (default: created_at)
  sort_order?: 'asc' | 'desc';  // Sort order (default: asc)
  fiscal_year?: number;  // Filter by specific fiscal year
  default_to_current_fy?: boolean;  // Auto-filter to current FY if fiscal_year not provided
  unbudgeted_only?: boolean;  // When true, only projects with planned=0 for the fiscal year (unbudgeted proposal dropdown)
  exclude_zero_planned?: boolean;  // When true, exclude projects with planned=0 for the fiscal year (budgeted proposal dropdown)
  enabled?: boolean;  // Allow conditional fetching
}

// Use standardized response type
type FetchProjectsResponse = PaginatedListResponse<AopProject>;

export const useFetchProjects = (params: FetchProjectsParams) => {
  const {
    playbookSlug,
    workspaceSlug,
    page = 1,
    page_size = 100,  // Default to 100 for Create Proposal form compatibility
    status,
    priority,
    type,
    department_id,
    search,
    sort_by,
    sort_order,
    fiscal_year,
    default_to_current_fy = true,  // Default to true for proposal form
    unbudgeted_only = false,
    exclude_zero_planned = false,
    enabled = true
  } = params;

  return useQuery<FetchProjectsResponse>({
    queryKey: ['aop-projects', playbookSlug, workspaceSlug, page, page_size, status, priority, type, department_id, search, sort_by, sort_order, fiscal_year, default_to_current_fy, unbudgeted_only, exclude_zero_planned],
    enabled,
    queryFn: async () => {
      // Always use search endpoint - it works with empty query for listing all
      const searchParams = new URLSearchParams();

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      // Add search query if present (backend expects 'search_term')
      if (search) {
        searchParams.set('search_term', search);
      }

      // Add filters
      if (status) searchParams.set('status', status);
      if (priority) searchParams.set('priority', priority);
      if (type) searchParams.set('type', type);
      if (department_id) searchParams.set('department_id', department_id);

      // Add fiscal year filter
      if (fiscal_year) {
        searchParams.set('fiscal_year', fiscal_year.toString());
      }
      if (default_to_current_fy) {
        searchParams.set('default_to_current_fy', 'true');
      }
      if (unbudgeted_only) {
        searchParams.set('unbudgeted_only', 'true');
      }
      if (exclude_zero_planned) {
        searchParams.set('exclude_zero_planned', 'true');
      }

      // Add pagination
      searchParams.set('page', page.toString());
      searchParams.set('page_size', page_size.toString());

      // Add sorting (default: created_at ASC for insertion order matching spreadsheet)
      searchParams.set('sort_by', sort_by || 'created_at');
      searchParams.set('sort_order', sort_order || 'asc');

      // Build path-based URL: /playbooks/{playbook_slug}/aop/projects/search
      const url = `/playbooks/${playbookSlug}/aop/projects/search?${searchParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch AOP projects');
      }

      const result = await response.json();

      // Use standardized parser
      return parseListResponse<AopProject>(result, page, page_size);
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};