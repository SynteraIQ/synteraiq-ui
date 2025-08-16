import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/utils/api';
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
      if (data.success && data.projects) {
        return data.projects;
      }

      // Fallback for direct array response
      if (Array.isArray(data)) {
        return data;
      }

      return [];
    },
  });
};

