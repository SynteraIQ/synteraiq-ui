/**
 * useUpdateApprovalChain Hook
 * 
 * React Query hook to update an approval chain
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalChain, ApprovalChainUpdateRequest } from '../model/types';

export const useUpdateApprovalChain = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ApprovalChainUpdateRequest }) => {
      const response = await fetchClient(
        `/finance/approval-matrices/chains/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(data),
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to update approval chain');
      }
      
      const result = await response.json();
      return result.data as ApprovalChain;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-chains'] });
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
      toast.success('Approval chain updated successfully');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to update approval chain';
      if (error?.status === 404) {
        toast.error('Approval chain not found');
      } else {
        toast.error(message);
      }
    },
  });
};

