/**
 * useDeleteApprovalThreshold Hook
 * 
 * React Query hook to delete an approval threshold
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

export const useDeleteApprovalThreshold = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await fetchClient(`/finance/approval-thresholds/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-thresholds'] });
      toast.success('Approval threshold deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to delete approval threshold');
    },
  });
};

