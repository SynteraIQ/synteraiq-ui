/**
 * Hook to fetch role maps for a specific user
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import type { RoleMap } from '../model/types';

interface UserRoleMapsResponse {
  role_code: string;
  role_name: string;
  role_id: string;
  scope: string;
  workspace_id?: string;
  department_id?: string;
  playbook_id?: string;
  playbook_name?: string;
  is_primary: boolean;
}

export const useFetchRoleMapsForUser = (userId: string | undefined, enabled: boolean = true) => {
  return useQuery<UserRoleMapsResponse[]>({
    queryKey: ['role-maps', 'user', userId],
    queryFn: async () => {
      if (!userId) return [];

      const response = await fetchClient(
        `/core/role-maps/user/${userId}`,
        { authRequired: true }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch user role maps');
      }

      const result = await response.json();
      // Backend returns { data: [...] }
      return result.data || [];
    },
    enabled: enabled && !!userId,
    staleTime: 60000, // 1 minute
  });
};
