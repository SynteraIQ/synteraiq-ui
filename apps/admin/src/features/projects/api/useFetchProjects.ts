import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { GetProjectItem, GetProjectsParams } from '@/types/projects/get-projects';

export const useFetchProjects = (params: GetProjectsParams = {}) => {
  const { page = 1, pageSize = 20, status, search, department, project_type } = params;

  return useQuery<GetProjectItem[]>({
    queryKey: ['projects', page, pageSize, status, search, department, project_type],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        limit: pageSize.toString(),
        offset: ((page - 1) * pageSize).toString(),
        ...(status && status !== 'all' && { status }),
        ...(search && { search }),
        ...(department && department !== 'all' && { department }),
        ...(project_type && project_type !== 'all' && { project_type }),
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