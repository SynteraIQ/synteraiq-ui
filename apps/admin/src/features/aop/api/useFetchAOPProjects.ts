import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/types/aop';

export const useFetchAOPProjects = () => {
  return useQuery<AopProject[]>({
    queryKey: ['aop-projects'],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/aop/projects');

      if (!response.ok) {
        throw new Error('Failed to fetch AOP projects');
      }

      const data = await response.json();

      // Handle the response structure from the API
      if (data.success && data.projects?.length) {
        return data.projects;
      }

      return [];
    },
  });
};

