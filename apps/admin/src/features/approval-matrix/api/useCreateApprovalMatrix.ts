/**
 * useCreateApprovalMatrix Hook
 * 
 * React Query hook to create a new approval matrix
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalMatrix, ApprovalMatrixCreateRequest } from '../model/types';

export const useCreateApprovalMatrix = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ApprovalMatrixCreateRequest) => {
      const response = await fetchClient(
        '/finance/approval-matrices',
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to create approval matrix');
      }
      
      const result = await response.json();
      return result.data as ApprovalMatrix;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-matrices'] });
      toast.success('Approval matrix created successfully');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to create approval matrix';
      if (error?.status === 404) {
        toast.error('Selected approval chain not found');
      } else {
        toast.error(message);
      }
    },
  });
};

