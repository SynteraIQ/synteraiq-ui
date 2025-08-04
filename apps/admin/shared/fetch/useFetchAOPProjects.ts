import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getToken } from '../../lib/api';
import { AOPProject } from '../../app/capex-proposal/types';

export const useFetchAOPProjects = () => {
  return useQuery<AOPProject[]>({
    queryKey: ['aop-projects'],
    queryFn: async () => {
      const token = await getToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${env.API_URL}/capex/aop/projects-for-proposals`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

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

