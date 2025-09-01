import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/src/features/projects/model/types';

interface FetchProjectsParams {
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
}

interface FetchProjectsResponse {
  items: AopProject[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export const useFetchProjects = (params?: FetchProjectsParams) => {
  const { page = 1, page_size = 10, status, search } = params || {};

  return useQuery<AopProject[]>({
    queryKey: ['aop-projects', page, page_size, status, search],
    queryFn: async () => {
      // Build query params for API
      const queryParams = new URLSearchParams();
      if (page) queryParams.append('page', page.toString());
      if (page_size) queryParams.append('page_size', page_size.toString());
      if (status) queryParams.append('status', status);
      if (search) queryParams.append('search', search);

      const url = `/finance/capex/aop/projects${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch AOP projects');
      }

      const data = await response.json();

      // Handle various response formats
      // Check for { success: true, data: [...] } format
      if (data.success && data.data) {
        return Array.isArray(data.data) ? data.data : [];
      }
      
      // Check for { success: true, projects: [...] } format
      if (data.success && data.projects) {
        return data.projects;
      }

      // Check for { items: [...] } format
      if (data.items && Array.isArray(data.items)) {
        return data.items;
      }

      // Direct array response
      if (Array.isArray(data)) {
        return data;
      }

      return [];
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};