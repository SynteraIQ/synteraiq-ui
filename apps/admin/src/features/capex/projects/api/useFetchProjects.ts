import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { AopProject } from '@/src/features/capex/projects/model/types';
import { PaginatedResponse } from '@/src/shared/utils/pagination-utils';

interface FetchProjectsParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
  page?: number;
  page_size?: number;
  status?: string;
  priority?: string;
  type?: string;
  nature?: string;
  search?: string;
  enabled?: boolean;  // Allow conditional fetching
}

// Use common PaginatedResponse type
type FetchProjectsResponse = PaginatedResponse<AopProject>;

export const useFetchProjects = (params: FetchProjectsParams) => {
  const {
    playbookSlug,
    workspaceSlug,
    page = 1,
    page_size = 100,  // Default to 100 for Create Proposal form compatibility
    status,
    priority,
    type,
    nature,
    search,
    enabled = true
  } = params;

  return useQuery<FetchProjectsResponse>({
    queryKey: ['aop-projects', playbookSlug, workspaceSlug, page, page_size, status, priority, type, nature, search],
    enabled,
    queryFn: async () => {
      // Always use search endpoint - it works with empty query for listing all
      const searchParams = new URLSearchParams();

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      // Add search query if present
      if (search) {
        searchParams.set('search', search);
      }

      // Add filters
      if (status) searchParams.set('status', status);
      if (priority) searchParams.set('priority', priority);
      if (type) searchParams.set('type', type);
      if (nature) searchParams.set('nature', nature);

      // Add pagination
      searchParams.set('page', page.toString());
      searchParams.set('page_size', page_size.toString());

      // Add sorting
      searchParams.set('sort_by', 'created_at');
      searchParams.set('sort_order', 'desc');

      // Build path-based URL: /playbooks/{playbook_slug}/aop/projects/search
      const url = `/playbooks/${playbookSlug}/aop/projects/search?${searchParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch AOP projects');
      }

      const result = await response.json();

      // Standardized backend format: {success: true, data: [...], meta: {pagination: {...}}}
      if (!result.success) {
        throw new Error(result.message || 'API request failed');
      }

      if (!Array.isArray(result.data)) {
        console.error('Unexpected API response format - data is not an array:', result);
        throw new Error('Expected data to be an array');
      }

      const pagination = result.meta?.pagination || {};

      return {
        items: result.data,
        total: pagination.total || result.data.length,
        page: pagination.page || page,
        page_size: pagination.page_size || page_size,
        total_pages: pagination.total_pages || Math.ceil((pagination.total || result.data.length) / page_size),
      };
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};