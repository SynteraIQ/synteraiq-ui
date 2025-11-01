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
}

// Use common PaginatedResponse type
type FetchProjectsResponse = PaginatedResponse<AopProject>;

export const useFetchProjects = (params: FetchProjectsParams) => {
  const {
    playbookSlug,
    workspaceSlug,
    page = 1,
    page_size = 5,
    status,
    priority,
    type,
    nature,
    search
  } = params;

  return useQuery<FetchProjectsResponse>({
    queryKey: ['aop-projects', playbookSlug, workspaceSlug, page, page_size, status, priority, type, nature, search],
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

      // Backend returns: { success, data: { items: [...], total }, message, timestamp }
      const responseData = result.data || {};
      const items = responseData.items || [];
      const total = responseData.total || 0;

      // Calculate pagination from total and page_size
      const totalPages = Math.ceil(total / page_size) || 1;

      return {
        items: Array.isArray(items) ? items : [],
        total,
        page,
        page_size,
        total_pages: totalPages,
      };
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};