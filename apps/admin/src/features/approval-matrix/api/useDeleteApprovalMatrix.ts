/**
 * useDeleteApprovalMatrix Hook
 * 
 * React Query hook to delete an approval matrix
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

export const useDeleteApprovalMatrix = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await fetchClient(`/finance/approval-matrices/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
      toast.success('Approval matrix deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to delete approval matrix');
    },
  });
};

