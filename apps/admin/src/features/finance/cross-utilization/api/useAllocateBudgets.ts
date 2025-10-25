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
      const response = await fetchClient(`/finance/cross-utilization/${requestId}/allocate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to allocate budgets');
      }

      const result: {
        request: CrossUtilizationRequest;
        allocations: CrossUtilizationAllocation[];
      } = await response.json();

      return result;
    },
    onSuccess: () => {
      // Invalidate request detail and list
      queryClient.invalidateQueries({ queryKey: ['cross-util-request', requestId] });
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests'] });
      queryClient.invalidateQueries({ queryKey: ['available-budgets'] });
    },
  });
};

