/**
 * useAllocateBudgets Hook
 * 
 * Mutation to allocate budgets to a cross-utilization request
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type {
  AllocateBudgetsInput,
  CrossUtilizationRequest,
  CrossUtilizationAllocation,
} from '../model/types';

export const useAllocateBudgets = (requestId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AllocateBudgetsInput) => {
      const response = await fetchClient.post<{
        request: CrossUtilizationRequest;
        allocations: CrossUtilizationAllocation[];
      }>(`/finance/cross-utilization/${requestId}/allocate`, data);

      return response;
    },
    onSuccess: () => {
      // Invalidate request detail and list
      queryClient.invalidateQueries({ queryKey: ['cross-util-request', requestId] });
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests'] });
      queryClient.invalidateQueries({ queryKey: ['available-budgets'] });
    },
  });
};

