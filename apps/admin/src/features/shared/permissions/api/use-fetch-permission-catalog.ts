import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { PermissionCatalogResponse } from '../model/permission-catalog-types';

/**
 * Hook to fetch the permissions catalog
 * Returns all available permissions organized by category
 * Requires role.read permission
 */
export const useFetchPermissionCatalog = () => {
  return useQuery<PermissionCatalogResponse>({
    queryKey: ['permissions', 'catalog'],
    queryFn: async () => {
      const response = await fetchClient('/core/permissions/catalog', {
        method: 'GET',
        authRequired: true,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.detail ||
          errorData?.message ||
          'Failed to fetch permissions catalog'
        );
      }

      return response.json();
    },
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes - permissions don't change often
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
    retry: 2, // Retry twice on failure
  });
};