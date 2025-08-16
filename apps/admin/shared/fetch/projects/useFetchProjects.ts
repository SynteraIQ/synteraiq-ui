import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/utils/api';
import { GetProjectItem, GetProjectsParams } from '@/types/projects/get-projects';

export const useFetchProjects = (params: GetProjectsParams = {}) => {
  const { page = 1, pageSize = 10, status, search } = params;

  return useQuery<GetProjectItem[]>({
    queryKey: ['projects', page, pageSize, status, search],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(status && status !== 'all' && { status }),
        ...(search && { search }),
      });

      const response = await fetchClient(`/finance/capex/aop/projects?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch projects');
      }

      const data = await response.json();
      return data || [];
    },
  });
};