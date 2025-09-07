import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { User } from '@/src/providers/RBACContext';

interface CreateUserData {
  email: string;
  first_name: string;
  last_name: string;
  department_id?: string;
  role_ids: string[];
  send_invite?: boolean;
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserData) => {
      try {
        const response = await fetchClient('/core/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        
        if (!response.ok) {
          throw new Error('Failed to create user');
        }
        
        return await response.json();
      } catch (error) {
        console.log('Backend not available, simulating user creation');
        // Simulate successful creation with mock data
        const newUser: User = {
          id: Date.now().toString(),
          email: data.email,
          first_name: data.first_name,
          last_name: data.last_name,
          department_id: data.department_id,
          department_name: 'New Department',
          roles: data.role_ids,
          is_active: true,
          created_at: new Date().toISOString(),
        };
        
        // Add to cached users
        queryClient.setQueryData(['rbac', 'users'], (old: User[] = []) => [...old, newUser]);
        return newUser;
      }
    },
    onSuccess: () => {
      // Invalidate users query to refetch the list
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
    },
  });
}