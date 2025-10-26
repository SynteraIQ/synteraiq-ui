/**
 * useCreateApprovalChain Hook
 * 
 * React Query hook to create a new approval chain with levels
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalChain, ApprovalChainCreateRequest } from '../model/types';

export const useCreateApprovalChain = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ApprovalChainCreateRequest) => {
      const response = await fetchClient(
        '/finance/approval-matrices/chains',
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to create approval chain');
      }
      
      const result = await response.json();
      return result.data as ApprovalChain;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-chains'] });
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
      toast.success('Approval chain created successfully');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to create approval chain';
      if (error?.status === 409) {
        toast.error('A chain with this name already exists');
      } else {
        toast.error(message);
      }
    },
  });
};

