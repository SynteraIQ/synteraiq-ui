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
      const response = await fetchClient.post<{
        request: CrossUtilizationRequest;
      }>('/finance/cross-utilization', data);

      return response.request;
    },
    onSuccess: () => {
      // Invalidate requests list
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests'] });
    },
  });
};

