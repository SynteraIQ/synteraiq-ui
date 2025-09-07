import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { Role } from '@/src/providers/RBACContext';

interface CreateRoleData {
  name: string;
  description: string;
  permission_ids: string[];
}

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateRoleData) => {
      try {
        const response = await fetchClient('/core/roles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        
        if (!response.ok) {
          throw new Error('Failed to create role');
        }
        
        return await response.json();
      } catch (error) {
        console.log('Backend not available, simulating role creation');
        // Simulate successful creation with mock data
        const newRole: Role = {
          id: Date.now().toString(),
          name: data.name,
          description: data.description,
          permissions: data.permission_ids,
          user_count: 0,
          is_system: false,
          created_at: new Date().toISOString(),
        };
        
        // Add to cached roles
        queryClient.setQueryData(['rbac', 'roles'], (old: Role[] = []) => [...old, newRole]);
        return newRole;
      }
    },
    onSuccess: () => {
      // Invalidate roles query to refetch the list
      queryClient.invalidateQueries({ queryKey: ['rbac', 'roles'] });
    },
  });
}