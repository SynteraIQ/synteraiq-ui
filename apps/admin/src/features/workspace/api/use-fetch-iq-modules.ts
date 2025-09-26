import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { IQModulesResponse } from '@/src/features/workspace/model/iq-module-types';

/**
 * Hook to fetch available IQ modules catalog from the API
 */
export const useFetchIQModules = () => {
  return useQuery<IQModulesResponse>({
    queryKey: ['iq-modules-catalog'],
    queryFn: async () => {
      const url = '/core/account/catalog';

      const response = await fetchClient(url);

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Failed to fetch IQ modules');
      }

      return response.json();
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
};