import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/src/features/projects/model/types';
import { mockAopProjects } from './mockAOPProjectData';

// Feature flag to use mock data
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true' || false; // Set to false to use backend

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
      // Use mock data if flag is set
      if (USE_MOCK_DATA) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Filter mock data based on params
        let filteredProjects = [...mockAopProjects];

        if (search) {
          filteredProjects = filteredProjects.filter(project =>
            project.name?.toLowerCase().includes(search.toLowerCase()) ||
            project.project_no?.toLowerCase().includes(search.toLowerCase()) ||
            project.description?.toLowerCase().includes(search.toLowerCase())
          );
        }

        if (status && status !== 'all') {
          filteredProjects = filteredProjects.filter(project =>
            project.status?.toLowerCase() === status.toLowerCase()
          );
        }

        // Note: For mock data, we return all filtered results
        // Real API would handle pagination server-side
        return filteredProjects;
      }

      // Build query params for real API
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