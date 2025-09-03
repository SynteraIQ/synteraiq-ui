import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/src/features/projects/model/types';
import { PaginatedResponse } from '@/src/utils/pagination-utils';

interface FetchProjectsParams {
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

export const useFetchProjects = (params?: FetchProjectsParams) => {
  const { 
    page = 1, 
    page_size = 5, 
    status, 
    priority,
    type,
    nature,
    search 
  } = params || {};

  return useQuery<FetchProjectsResponse>({
    queryKey: ['aop-projects', page, page_size, status, priority, type, nature, search],
    queryFn: async () => {
      // Always use search endpoint - it works with empty query for listing all
      const searchParams = new URLSearchParams();
      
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

      const url = `/finance/capex/aop/projects/search?${searchParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch AOP projects');
      }

      const data = await response.json();

      // Backend uses camelCase: totalCount, totalPages, pageSize
      return {
        items: data.data || [],
        total: data.meta?.pagination?.totalCount || 0,
        page: data.meta?.pagination?.page || 1,
        page_size: data.meta?.pagination?.pageSize || 5,
        total_pages: data.meta?.pagination?.totalPages || 1,
      };
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};