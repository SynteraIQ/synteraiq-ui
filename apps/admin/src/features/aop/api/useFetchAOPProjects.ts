import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/types/aop';

interface UseFetchAOPProjectsOptions {
  enabled?: boolean;
}

export const useFetchAOPProjects = (options?: UseFetchAOPProjectsOptions) => {
  const { enabled = true } = options || {};
  
  return useQuery<AopProject[]>({
    queryKey: ['aop-projects'],
    enabled,
    queryFn: async () => {
      console.log('Fetching AOP projects...');
      const response = await fetchClient('/finance/capex/aop/projects');

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch AOP projects:', response.status, errorText);
        throw new Error(`Failed to fetch AOP projects: ${response.status}`);
      }

      const data = await response.json();
      console.log('AOP projects response:', data);

      // Handle different response structures
      // The backend returns the array directly based on the code
      if (Array.isArray(data)) {
        return data;
      }
      
      // Handle wrapped response
      if (data.success && data.projects?.length) {
        return data.projects;
      }

      return [];
    },
  });
};

