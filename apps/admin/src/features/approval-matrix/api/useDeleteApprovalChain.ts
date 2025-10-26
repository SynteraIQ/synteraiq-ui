/**
 * useDeleteApprovalChain Hook
 * 
 * React Query hook to delete an approval chain
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

export const useDeleteApprovalChain = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await fetchClient(`/finance/approval-matrices/chains/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-chains'] });
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
      toast.success('Approval chain deleted successfully');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to delete approval chain';
      if (error?.status === 409) {
        toast.error('Cannot delete chain - it is being used by active matrices');
      } else {
        toast.error(message);
      }
    },
  });
};

