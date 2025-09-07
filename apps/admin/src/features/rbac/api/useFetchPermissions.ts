import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { Permission } from '@/src/providers/RBACContext';
import { mockPermissions } from '../mocks/mockData';

export function useFetchPermissions() {
  return useQuery({
    queryKey: ['rbac', 'permissions'],
    queryFn: async () => {
      try {
        const response = await fetchClient('/core/permissions');
        const data = await response.json();
        // Transform backend response to match our Permission type
        const permissions = data?.data?.map((perm: any) => ({
          id: perm.id,
          name: perm.name,
          resource: perm.resource,
          action: perm.action,
          description: perm.description,
        })) || [];
        return permissions;
      } catch (error) {
        console.error('Failed to fetch permissions, using mock data:', error);
        // Return mock data when backend is not available
        return mockPermissions;
      }
    },
  });
}