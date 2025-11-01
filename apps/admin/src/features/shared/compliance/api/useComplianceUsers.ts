import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { 
  GetUsersResponse, 
  ComplianceUser,
  CreateUserRequest,
  UpdateUserRequest 
} from '../model/types';

// Fetch all users
export const useComplianceUsers = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
  departmentId?: string;
}) => {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.search) searchParams.append('search', params.search);
  if (params?.role) searchParams.append('role', params.role);
  if (params?.status) searchParams.append('status', params.status);
  if (params?.departmentId) searchParams.append('departmentId', params.departmentId);

  return useQuery({
    queryKey: ['compliance', 'users', params],
    queryFn: async (): Promise<GetUsersResponse> => {
      const response = await fetchClient(`/core/compliance/users?${searchParams.toString()}`, {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      
      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Fetch single user
export const useComplianceUser = (userId: string) => {
  return useQuery({
    queryKey: ['compliance', 'users', userId],
    queryFn: async (): Promise<ComplianceUser> => {
      const response = await fetchClient(`/core/compliance/users/${userId}`, {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user');
      }
      
      return response.json();
    },
    enabled: !!userId,
  });
};

// Create user (invite)
export const useCreateComplianceUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserRequest): Promise<ComplianceUser> => {
      const response = await fetchClient('/core/compliance/users', {
        method: 'POST',
        body: JSON.stringify(data),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to create user');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch users
      queryClient.invalidateQueries({ queryKey: ['compliance', 'users'] });
    },
  });
};

// Update user
export const useUpdateComplianceUser = (userId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateUserRequest): Promise<ComplianceUser> => {
      const response = await fetchClient(`/core/compliance/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to update user');
      }
      
      return response.json();
    },
    onSuccess: (updatedUser) => {
      // Update the specific user in cache
      queryClient.setQueryData(['compliance', 'users', userId], updatedUser);
      // Invalidate users list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'users'] });
    },
  });
};

// Suspend/Activate user
export const useSuspendComplianceUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, suspend }: { userId: string; suspend: boolean }): Promise<ComplianceUser> => {
      const response = await fetchClient(`/core/compliance/users/${userId}/suspend`, {
        method: 'POST',
        body: JSON.stringify({ suspend }),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error(`Failed to ${suspend ? 'suspend' : 'activate'} user`);
      }
      
      return response.json();
    },
    onSuccess: (updatedUser) => {
      // Update the specific user in cache
      queryClient.setQueryData(['compliance', 'users', updatedUser.id], updatedUser);
      // Invalidate users list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'users'] });
    },
  });
};

// Assign roles to user
export const useAssignUserRoles = (userId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roleIds: string[]): Promise<ComplianceUser> => {
      const response = await fetchClient(`/core/compliance/users/${userId}/roles`, {
        method: 'PUT',
        body: JSON.stringify({ roleIds }),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to assign roles');
      }
      
      return response.json();
    },
    onSuccess: (updatedUser) => {
      // Update the specific user in cache
      queryClient.setQueryData(['compliance', 'users', userId], updatedUser);
      // Invalidate users list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'users'] });
    },
  });
};