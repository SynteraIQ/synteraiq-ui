import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { GetComplianceModulesResponse } from '../model/types';

export const useComplianceModules = () => {
  return useQuery({
    queryKey: ['compliance', 'modules'],
    queryFn: async (): Promise<GetComplianceModulesResponse> => {
      const response = await fetchClient('/core/compliance/modules', {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch compliance modules');
      }
      
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};