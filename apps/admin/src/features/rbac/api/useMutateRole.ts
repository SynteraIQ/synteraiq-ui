import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CreateRoleRequest, UpdateRoleRequest, Role } from '../model/types';
import { env } from '@/config/env';

// Create Role Mutation
export const useCreateRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation<Role, Error, CreateRoleRequest>({
    mutationFn: async (roleData: CreateRoleRequest) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const newRole: Role = {
          id: `role-${Date.now()}`,
          ...roleData,
          is_system_role: false,
          user_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        return newRole;
      }

      const response = await fetchClient('/rbac/roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(roleData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create role');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rbac', 'roles'] });
    },
  });
};

// Update Role Mutation
export const useUpdateRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation<Role, Error, UpdateRoleRequest>({
    mutationFn: async (roleData: UpdateRoleRequest) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const updatedRole: Role = {
          id: roleData.id,
          name: roleData.name || 'Updated Role',
          description: roleData.description || 'Updated description',
          category: roleData.category || 'operational',
          hierarchy_level: roleData.hierarchy_level || 4,
          is_system_role: false,
          permissions: roleData.permissions || [],
          user_count: 5,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: new Date().toISOString()
        };
        
        return updatedRole;
      }

      const response = await fetchClient(`/rbac/roles/${roleData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(roleData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update role');
      }

      return response.json();
    },
    onSuccess: (updatedRole) => {
      // Update the specific role in cache
      queryClient.setQueryData(['rbac', 'roles'], (oldData: Role[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.map(role => role.id === updatedRole.id ? updatedRole : role);
      });
      
      queryClient.invalidateQueries({ queryKey: ['rbac', 'roles'] });
    },
  });
};

// Delete Role Mutation
export const useDeleteRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation<{ success: boolean; message: string }, Error, string>({
    mutationFn: async (roleId: string) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 600));
        return { success: true, message: 'Role deleted successfully' };
      }

      const response = await fetchClient(`/rbac/roles/${roleId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete role');
      }

      return response.json();
    },
    onSuccess: (_, deletedRoleId) => {
      // Remove role from cache
      queryClient.setQueryData(['rbac', 'roles'], (oldData: Role[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.filter(role => role.id !== deletedRoleId);
      });
      
      queryClient.invalidateQueries({ queryKey: ['rbac', 'roles'] });
      // Also invalidate users since their role assignments might be affected
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
    },
  });
};

// Clone Role Mutation (useful for creating similar roles)
export const useCloneRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation<Role, Error, { role_id: string; new_name: string; new_description?: string }>({
    mutationFn: async ({ role_id, new_name, new_description }) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const clonedRole: Role = {
          id: `role-cloned-${Date.now()}`,
          name: new_name,
          description: new_description || `Cloned from existing role`,
          category: 'operational',
          hierarchy_level: 4,
          is_system_role: false,
          permissions: [],
          user_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        return clonedRole;
      }

      const response = await fetchClient(`/rbac/roles/${role_id}/clone`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ new_name, new_description }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to clone role');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rbac', 'roles'] });
    },
  });
};

// Update Role Permissions Mutation (specific for permission matrix changes)
export const useUpdateRolePermissions = () => {
  const queryClient = useQueryClient();
  
  return useMutation<Role, Error, { role_id: string; permissions: any[]; reason?: string }>({
    mutationFn: async ({ role_id, permissions, reason }) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const updatedRole: Role = {
          id: role_id,
          name: 'Mock Role',
          description: 'Mock description',
          category: 'operational',
          hierarchy_level: 4,
          is_system_role: false,
          permissions: permissions,
          user_count: 5,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: new Date().toISOString()
        };
        
        return updatedRole;
      }

      const response = await fetchClient(`/rbac/roles/${role_id}/permissions`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ permissions, reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update role permissions');
      }

      return response.json();
    },
    onSuccess: (updatedRole) => {
      queryClient.setQueryData(['rbac', 'roles'], (oldData: Role[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.map(role => role.id === updatedRole.id ? updatedRole : role);
      });
      
      queryClient.invalidateQueries({ queryKey: ['rbac', 'roles'] });
      // Invalidate audit logs since permission changes are audited
      queryClient.invalidateQueries({ queryKey: ['rbac', 'audit-logs'] });
    },
  });
};