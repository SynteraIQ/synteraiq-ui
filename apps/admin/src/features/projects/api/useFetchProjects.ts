import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/src/features/projects/model/types';

interface FetchProjectsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
}

export const useFetchProjects = (params?: FetchProjectsParams) => {
  const { page = 1, pageSize = 10, status, search } = params || {};

  return useQuery<AopProject[]>({
    queryKey: ['aop-projects', page, pageSize, status, search],
    queryFn: async () => {
      // Build query params for API
      const queryParams = new URLSearchParams();
      if (page) queryParams.append('page', page.toString());
      if (pageSize) queryParams.append('pageSize', pageSize.toString());
      if (status) queryParams.append('status', status);
      if (search) queryParams.append('search', search);

      const url = `/finance/capex/aop/projects${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch AOP projects');
      }

      const data = await response.json();

      // Handle the response structure from the API
      if (data.success && data.projects) {
        return data.projects;
      }

      // Try different response structures
      if (Array.isArray(data)) {
        return data;
      }

      if (data.items && Array.isArray(data.items)) {
        return data.items;
      }

      return [];
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
  });
};