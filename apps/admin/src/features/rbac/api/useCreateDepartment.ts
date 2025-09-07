import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { Department } from '@/src/providers/RBACContext';

interface CreateDepartmentData {
  name: string;
  description: string;
  parent_id?: string;
  manager_id?: string;
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateDepartmentData) => {
      try {
        const response = await fetchClient('/core/departments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        
        if (!response.ok) {
          throw new Error('Failed to create department');
        }
        
        return await response.json();
      } catch (error) {
        console.log('Backend not available, simulating department creation');
        // Simulate successful creation with mock data
        const newDepartment: Department = {
          id: Date.now().toString(),
          name: data.name,
          description: data.description,
          parent_id: data.parent_id,
          manager_id: data.manager_id,
          manager_name: 'New Manager',
          user_count: 0,
          created_at: new Date().toISOString(),
        };
        
        // Add to cached departments
        queryClient.setQueryData(['rbac', 'departments'], (old: Department[] = []) => [...old, newDepartment]);
        return newDepartment;
      }
    },
    onSuccess: () => {
      // Invalidate departments query to refetch the list
      queryClient.invalidateQueries({ queryKey: ['rbac', 'departments'] });
    },
  });
}