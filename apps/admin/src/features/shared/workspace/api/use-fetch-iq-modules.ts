import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { IQModulesResponse } from '@/src/features/shared/workspace/model/iq-module-types';

/**
 * Hook to fetch available IQ modules catalog from the API
 */
export const useFetchIQModules = (workspaceSlug?: string) => {
  return useQuery<IQModulesResponse>({
    queryKey: ['iq-modules-catalog', workspaceSlug ?? 'all'],
    queryFn: async () => {
      const qs = workspaceSlug ? `?workspace_slug=${encodeURIComponent(workspaceSlug)}` : '';
      const url = `/auth/iq-modules${qs}`;

      const response = await fetchClient(url);

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Failed to fetch IQ modules');
      }

      const json = await response.json();
      return json;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
};