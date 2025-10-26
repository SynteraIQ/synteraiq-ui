/**
 * useUpdateApprovalMatrix Hook
 * 
 * React Query hook to update an approval matrix
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalMatrix, ApprovalMatrixUpdateRequest } from '../model/types';

export const useUpdateApprovalMatrix = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ApprovalMatrixUpdateRequest }) => {
      const response = await fetchClient(
        `/finance/approval-matrices/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(data),
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to update approval matrix');
      }
      
      const result = await response.json();
      return result.data as ApprovalMatrix;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
      toast.success('Approval matrix updated successfully');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to update approval matrix';
      if (error?.status === 404) {
        toast.error('Approval matrix not found');
      } else {
        toast.error(message);
      }
    },
  });
};

