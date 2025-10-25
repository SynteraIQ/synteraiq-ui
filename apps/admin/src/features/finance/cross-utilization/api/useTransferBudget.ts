/**
 * useTransferBudget Hook
 * 
 * Mutation to approve and transfer budgets for a cross-utilization request
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type {
  TransferBudgetInput,
  CrossUtilizationRequest,
} from '../model/types';

export const useTransferBudget = (requestId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TransferBudgetInput) => {
      const response = await fetchClient.post<{
        request: CrossUtilizationRequest;
      }>(`/finance/cross-utilization/${requestId}/transfer`, data);

      return response.request;
    },
    onSuccess: () => {
      // Invalidate request detail and list
      queryClient.invalidateQueries({ queryKey: ['cross-util-request', requestId] });
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests'] });
      queryClient.invalidateQueries({ queryKey: ['available-budgets'] });
    },
  });
};

