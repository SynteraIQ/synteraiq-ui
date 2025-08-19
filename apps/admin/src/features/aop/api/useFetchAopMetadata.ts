import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

export interface AopFilterMetadata {
  departments: string[];
  statuses: string[];
  project_types: string[];
  budget_range: {
    min: number;
    max: number;
  };
}

export const useFetchAopMetadata = () => {
  return useQuery<AopFilterMetadata>({
    queryKey: ['aop-metadata', 'filters'],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/aop/metadata/filters');

      if (!response.ok) {
        throw new Error('Failed to fetch AOP filter metadata');
      }

      const data = await response.json();
      return data;
    },
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes (garbage collection time)
  });
};