import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { Role } from '@/src/providers/RBACContext';
import { mockRoles } from '../mocks/mockData';

export function useFetchRoles() {
  return useQuery({
    queryKey: ['rbac', 'roles'],
    queryFn: async () => {
      try {
        const response = await fetchClient('/core/roles');
        const data = await response.json();
        // Transform backend response to match our Role type
        const roles = data?.data?.map((role: any) => ({
          id: role.id,
          name: role.name,
          description: role.description,
          permissions: role.permissions || [],
          user_count: role.user_count || 0,
          is_system: role.is_system || false,
          created_at: role.created_at,
        })) || [];
        return roles;
      } catch (error) {
        console.error('Failed to fetch roles, using mock data:', error);
        // Return mock data when backend is not available
        return mockRoles;
      }
    },
  });
}