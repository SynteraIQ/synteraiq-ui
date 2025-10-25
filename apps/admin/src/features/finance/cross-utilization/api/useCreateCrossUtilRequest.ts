/**
 * useCreateCrossUtilRequest Hook
 * 
 * Mutation to create a new cross-utilization request
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type {
  CreateCrossUtilRequestInput,
  CrossUtilizationRequest,
} from '../model/types';

export const useCreateCrossUtilRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCrossUtilRequestInput) => {
      const response = await fetchClient('/finance/cross-utilization', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create cross-utilization request');
      }

      const result: { request: CrossUtilizationRequest } = await response.json();
      return result.request;
    },
    onSuccess: () => {
      // Invalidate requests list
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests'] });
    },
  });
};

