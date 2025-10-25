/**
 * useCreateApprovalThreshold Hook
 * 
 * React Query hook to create a new approval threshold
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalThreshold, ApprovalThresholdCreateRequest } from '../model/types';

export const useCreateApprovalThreshold = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ApprovalThresholdCreateRequest) => {
      const response = await fetchClient<{ success: boolean; data: ApprovalThreshold }>(
        '/finance/approval-thresholds',
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-thresholds'] });
      toast.success('Approval threshold created successfully');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create approval threshold');
    },
  });
};

