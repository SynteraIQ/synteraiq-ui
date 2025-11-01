import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { 
  GetRolesResponse, 
  Role,
  CreateRoleRequest,
  UpdateRoleRequest 
} from '../model/types';

// Fetch all roles
export const useRoles = () => {
  return useQuery({
    queryKey: ['compliance', 'roles'],
    queryFn: async (): Promise<GetRolesResponse> => {
      const response = await fetchClient('/core/compliance/roles', {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch roles');
      }
      
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - roles don't change often
  });
};

// Fetch single role
export const useRole = (roleId: string) => {
  return useQuery({
    queryKey: ['compliance', 'roles', roleId],
    queryFn: async (): Promise<Role> => {
      const response = await fetchClient(`/core/compliance/roles/${roleId}`, {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch role');
      }
      
      return response.json();
    },
    enabled: !!roleId,
  });
};

// Create role
export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateRoleRequest): Promise<Role> => {
      const response = await fetchClient('/core/compliance/roles', {
        method: 'POST',
        body: JSON.stringify(data),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to create role');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch roles
      queryClient.invalidateQueries({ queryKey: ['compliance', 'roles'] });
    },
  });
};

// Update role
export const useUpdateRole = (roleId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateRoleRequest): Promise<Role> => {
      const response = await fetchClient(`/core/compliance/roles/${roleId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to update role');
      }
      
      return response.json();
    },
    onSuccess: (updatedRole) => {
      // Update the specific role in cache
      queryClient.setQueryData(['compliance', 'roles', roleId], updatedRole);
      // Invalidate roles list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'roles'] });
    },
  });
};

// Delete role
export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roleId: string): Promise<void> => {
      const response = await fetchClient(`/core/compliance/roles/${roleId}`, {
        method: 'DELETE',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete role');
      }
    },
    onSuccess: () => {
      // Invalidate roles list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'roles'] });
    },
  });
};