import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/types/aop';

export const useFetchAOPUploadHistory = () => {
  return useQuery<AopProject[]>({
    queryKey: ['aop-upload-history'],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/aop/upload-history');

      if (!response.ok) {
        throw new Error('Failed to fetch AOP upload history');
      }

      const data = await response.json();

      // Handle the response structure from the API
      if (data.success && data.history) {
        return data.history;
      }

      // Fallback for direct array response
      if (Array.isArray(data)) {
        return data;
      }

      return [];
    },
  });
};

