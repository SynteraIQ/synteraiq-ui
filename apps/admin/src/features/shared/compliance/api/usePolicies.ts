import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { 
  GetPoliciesResponse, 
  Policy,
  CreatePolicyRequest,
  UpdatePolicyRequest 
} from '../model/types';

// Fetch all policies
export const usePolicies = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
}) => {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.search) searchParams.append('search', params.search);
  if (params?.category) searchParams.append('category', params.category);
  if (params?.status) searchParams.append('status', params.status);

  return useQuery({
    queryKey: ['compliance', 'policies', params],
    queryFn: async (): Promise<GetPoliciesResponse> => {
      const response = await fetchClient(`/core/compliance/policies?${searchParams.toString()}`, {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch policies');
      }
      
      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Fetch single policy
export const usePolicy = (policyId: string) => {
  return useQuery({
    queryKey: ['compliance', 'policies', policyId],
    queryFn: async (): Promise<Policy> => {
      const response = await fetchClient(`/core/compliance/policies/${policyId}`, {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch policy');
      }
      
      return response.json();
    },
    enabled: !!policyId,
  });
};

// Create policy
export const useCreatePolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePolicyRequest): Promise<Policy> => {
      const response = await fetchClient('/core/compliance/policies', {
        method: 'POST',
        body: JSON.stringify(data),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to create policy');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch policies
      queryClient.invalidateQueries({ queryKey: ['compliance', 'policies'] });
    },
  });
};

// Update policy
export const useUpdatePolicy = (policyId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdatePolicyRequest): Promise<Policy> => {
      const response = await fetchClient(`/core/compliance/policies/${policyId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to update policy');
      }
      
      return response.json();
    },
    onSuccess: (updatedPolicy) => {
      // Update the specific policy in cache
      queryClient.setQueryData(['compliance', 'policies', policyId], updatedPolicy);
      // Invalidate policies list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'policies'] });
    },
  });
};

// Delete policy
export const useDeletePolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (policyId: string): Promise<void> => {
      const response = await fetchClient(`/core/compliance/policies/${policyId}`, {
        method: 'DELETE',
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete policy');
      }
    },
    onSuccess: () => {
      // Invalidate policies list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'policies'] });
    },
  });
};

// Archive/Unarchive policy
export const useArchivePolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ policyId, archive }: { policyId: string; archive: boolean }): Promise<Policy> => {
      const response = await fetchClient(`/core/compliance/policies/${policyId}/archive`, {
        method: 'POST',
        body: JSON.stringify({ archive }),
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error(`Failed to ${archive ? 'archive' : 'unarchive'} policy`);
      }
      
      return response.json();
    },
    onSuccess: (updatedPolicy) => {
      // Update the specific policy in cache
      queryClient.setQueryData(['compliance', 'policies', updatedPolicy.id], updatedPolicy);
      // Invalidate policies list
      queryClient.invalidateQueries({ queryKey: ['compliance', 'policies'] });
    },
  });
};