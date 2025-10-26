/**
 * useUpdateApprovalThreshold Hook
 * 
 * React Query hook to update an existing approval threshold
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalThreshold, ApprovalThresholdUpdateRequest } from '../model/types';

export const useUpdateApprovalThreshold = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ApprovalThresholdUpdateRequest }) => {
      const response = await fetchClient(
        `/finance/approval-thresholds/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(data),
        }
      );
      
      if (!response.ok) {
        throw new Error('Failed to update approval threshold');
      }
      
      const result = await response.json();
      return result.data as ApprovalThreshold;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-thresholds'] });
      toast.success('Approval threshold updated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update approval threshold');
    },
  });
};

