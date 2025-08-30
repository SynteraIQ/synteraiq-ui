import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { Role } from '../model/types';
import { mockRoles } from '../model/mocks';

export interface FetchRolesParams {
  category?: Role['category'];
  include_permissions?: boolean;
  include_user_count?: boolean;
  is_active?: boolean;
}

export const useFetchRoles = (params?: FetchRolesParams) => {
  return useQuery<Role[]>({
    queryKey: ['rbac', 'roles', params],
    queryFn: async () => {
      if (env.MOCK_API_RESPONSE) {
        // Apply filters to mock data
        let filteredRoles = mockRoles;
        
        if (params?.category) {
          filteredRoles = filteredRoles.filter(role => role.category === params.category);
        }
        
        return filteredRoles;
      }

      const searchParams = new URLSearchParams();
      if (params?.category) searchParams.set('category', params.category);
      if (params?.include_permissions) searchParams.set('include_permissions', 'true');
      if (params?.include_user_count) searchParams.set('include_user_count', 'true');
      if (params?.is_active !== undefined) searchParams.set('is_active', String(params.is_active));

      const url = `/rbac/roles${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch roles');
      }

      const data = await response.json();
      return data.roles || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};