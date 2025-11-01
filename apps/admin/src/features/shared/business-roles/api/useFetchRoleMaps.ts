/**
 * Hook to fetch role maps for a business role
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { RoleMap } from '../model/role-map-types';

interface RoleMapResponse {
  items: RoleMap[];
}

export const useFetchRoleMaps = (businessRoleId: string, enabled: boolean = true) => {
  return useQuery<RoleMapResponse>({
    queryKey: ['role-maps', businessRoleId],
    queryFn: async () => {
      const response = await fetchClient(
        `/core/role-maps/role/${businessRoleId}`,
        { method: 'GET' }
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch role maps');
      }
      
      const result = await response.json();
      // Backend returns { data: { items: [...] } }
      return result.data;
    },
    enabled,
  });
};

