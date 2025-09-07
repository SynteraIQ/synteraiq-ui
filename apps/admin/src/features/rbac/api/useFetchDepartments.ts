import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { Department } from '@/src/providers/RBACContext';
import { mockDepartments } from '../mocks/mockData';

export function useFetchDepartments() {
  return useQuery({
    queryKey: ['rbac', 'departments'],
    queryFn: async () => {
      try {
        const response = await fetchClient('/core/departments');
        const data = await response.json();
        // Transform backend response to match our Department type
        const departments = data?.data?.map((dept: any) => ({
          id: dept.id,
          name: dept.name,
          description: dept.description,
          parent_id: dept.parent_id,
          manager_id: dept.manager_id,
          manager_name: dept.manager_name,
          user_count: dept.user_count || 0,
          created_at: dept.created_at,
        })) || [];
        return departments;
      } catch (error) {
        console.error('Failed to fetch departments, using mock data:', error);
        // Return mock data when backend is not available
        return mockDepartments;
      }
    },
  });
}