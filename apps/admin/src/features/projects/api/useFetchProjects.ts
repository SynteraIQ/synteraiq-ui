import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/src/features/projects/model/types';
import { PaginatedResponse, buildQueryParams, createPaginatedResponse } from '@/src/utils/pagination-utils';

interface FetchProjectsParams {
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
}

// Use common PaginatedResponse type
type FetchProjectsResponse = PaginatedResponse<AopProject>;

export const useFetchProjects = (params?: FetchProjectsParams) => {
  const { page = 1, page_size = 10, status, search } = params || {};

  return useQuery<FetchProjectsResponse>({
    queryKey: ['aop-projects', page, page_size, status, search],
    queryFn: async () => {
      // Use common utility to build query params
      const queryParams = buildQueryParams({
        page,
        page_size,
        status,
        search,
      });

      const url = `/finance/capex/aop/projects?${queryParams}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch AOP projects');
      }

      const data = await response.json();

      // Handle various response formats
      // Check for { success: true, data: [...] } format
      if (data.success && data.data) {
        const items = Array.isArray(data.data) ? data.data : [];
        // If backend provides pagination metadata, use it
        if (data.meta?.pagination) {
          return {
            items,
            total: data.meta.pagination.total || items.length,
            page: data.meta.pagination.page || page,
            page_size: data.meta.pagination.page_size || page_size,
            total_pages: data.meta.pagination.total_pages || Math.ceil(items.length / page_size),
          };
        }
        return createPaginatedResponse(items, { page, page_size });
      }
      
      // Check for { success: true, projects: [...] } format
      if (data.success && data.projects) {
        return createPaginatedResponse(data.projects, { page, page_size });
      }

      // Check for paginated response format
      if (data.items && Array.isArray(data.items)) {
        return {
          items: data.items,
          total: data.total || data.items.length,
          page: data.page || page,
          page_size: data.page_size || page_size,
          total_pages: data.total_pages || Math.ceil((data.total || data.items.length) / page_size),
        };
      }

      // Direct array response
      if (Array.isArray(data)) {
        return createPaginatedResponse(data, { page, page_size });
      }

      return createPaginatedResponse([], { page, page_size });
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};