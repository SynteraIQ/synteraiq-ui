import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CreateUserRequest, UpdateUserRequest, User, BulkUserOperation } from '../model/types';
import { env } from '@/config/env';

// Create User Mutation
export const useCreateUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation<User, Error, CreateUserRequest>({
    mutationFn: async (userData: CreateUserRequest) => {
      if (env.MOCK_API_RESPONSE) {
        // Mock response - simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const newUser: User = {
          id: `user-${Date.now()}`,
          ...userData,
          role_name: 'Assigned Role', // Would come from role lookup
          status: 'pending' as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        return newUser;
      }

      const response = await fetchClient('/rbac/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create user');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch users list
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
    },
  });
};

// Update User Mutation
export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation<User, Error, UpdateUserRequest>({
    mutationFn: async (userData: UpdateUserRequest) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Mock update response
        const updatedUser: User = {
          id: userData.id,
          name: userData.name || 'Mock User',
          email: userData.email || 'mock@company.com',
          department: userData.department || 'IT',
          role_id: userData.role_id || 'role-initiator',
          role_name: userData.role_id === 'role-ceo' ? 'CEO' : 'Updated Role',
          status: userData.status || 'active',
          employee_id: userData.employee_id,
          phone: userData.phone,
          designation: userData.designation,
          manager_id: userData.manager_id,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: new Date().toISOString()
        };
        
        return updatedUser;
      }

      const response = await fetchClient(`/rbac/users/${userData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update user');
      }

      return response.json();
    },
    onSuccess: (updatedUser) => {
      // Update the specific user in cache
      queryClient.setQueryData(['rbac', 'users'], (oldData: any) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          users: oldData.users.map((user: User) => 
            user.id === updatedUser.id ? updatedUser : user
          )
        };
      });
      
      // Invalidate queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
    },
  });
};

// Delete User Mutation
export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  
  return useMutation<{ success: boolean; message: string }, Error, string>({
    mutationFn: async (userId: string) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 600));
        return { success: true, message: 'User deleted successfully' };
      }

      const response = await fetchClient(`/rbac/users/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete user');
      }

      return response.json();
    },
    onSuccess: (_, deletedUserId) => {
      // Remove user from cache
      queryClient.setQueryData(['rbac', 'users'], (oldData: any) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          users: oldData.users.filter((user: User) => user.id !== deletedUserId),
          total_count: oldData.total_count - 1
        };
      });
      
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
    },
  });
};

// Bulk Operations Mutation
export const useBulkUserOperation = () => {
  const queryClient = useQueryClient();
  
  return useMutation<{ success: boolean; affected_count: number; message: string }, Error, BulkUserOperation>({
    mutationFn: async (operation: BulkUserOperation) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        return { 
          success: true, 
          affected_count: operation.user_ids.length,
          message: `Successfully ${operation.action}d ${operation.user_ids.length} users`
        };
      }

      const response = await fetchClient('/rbac/users/bulk-operation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(operation),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Bulk operation failed');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate all user queries since bulk operations can affect multiple users
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
    },
  });
};

// Change User Role Mutation (specific for role changes with audit trail)
export const useChangeUserRole = () => {
  const queryClient = useQueryClient();
  
  return useMutation<User, Error, { user_id: string; new_role_id: string; reason?: string }>({
    mutationFn: async ({ user_id, new_role_id, reason }) => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock role change response
        const updatedUser: User = {
          id: user_id,
          name: 'Mock User',
          email: 'mock@company.com',
          department: 'IT',
          role_id: new_role_id,
          role_name: new_role_id === 'role-ceo' ? 'CEO' : 'Updated Role',
          status: 'active',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: new Date().toISOString()
        };
        
        return updatedUser;
      }

      const response = await fetchClient(`/rbac/users/${user_id}/change-role`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ new_role_id, reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to change user role');
      }

      return response.json();
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(['rbac', 'users'], (oldData: any) => {
        if (!oldData) return oldData;
        
        return {
          ...oldData,
          users: oldData.users.map((user: User) => 
            user.id === updatedUser.id ? updatedUser : user
          )
        };
      });
      
      queryClient.invalidateQueries({ queryKey: ['rbac', 'users'] });
      // Also invalidate audit logs
      queryClient.invalidateQueries({ queryKey: ['rbac', 'audit-logs'] });
    },
  });
};