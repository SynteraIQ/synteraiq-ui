import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { User } from '@/src/providers/RBACContext';
import { mockUsers } from '../mocks/mockData';

export function useFetchUsers() {
  return useQuery({
    queryKey: ['rbac', 'users'],
    queryFn: async () => {
      try {
        const response = await fetchClient('/core/users');
        const data = await response.json();
        // Transform backend response to match our User type
        const users = data?.data?.map((user: any) => ({
          id: user.id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          department_id: user.department_id,
          department_name: user.department_name,
          roles: user.roles || [],
          is_active: user.is_active !== false,
          created_at: user.created_at,
          last_login: user.last_login,
        })) || [];
        return users;
      } catch (error) {
        console.error('Failed to fetch users, using mock data:', error);
        // Return mock data when backend is not available
        return mockUsers;
      }
    },
  });
}