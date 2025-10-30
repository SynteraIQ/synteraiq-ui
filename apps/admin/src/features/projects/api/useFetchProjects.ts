import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/src/features/projects/model/types';
import { PaginatedResponse } from '@/src/utils/pagination-utils';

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

      const data = await response.json();

      // Backend returns snake_case: total, total_pages, page_size
      return {
        items: data.data || [],
        total: data.meta?.pagination?.total || 0,
        page: data.meta?.pagination?.page || 1,
        page_size: data.meta?.pagination?.page_size || 5,
        total_pages: data.meta?.pagination?.total_pages || 1,
      };
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};