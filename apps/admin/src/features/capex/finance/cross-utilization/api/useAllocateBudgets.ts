/**
 * useAllocateBudgets Hook
 * 
 * Mutation to allocate budgets to a cross-utilization request
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { buildPlaybookEndpoint } from '@/src/shared/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/contexts/PlaybookRouteContext';
import type {
  AllocateBudgetsInput,
  CrossUtilizationRequest,
  CrossUtilizationAllocation,
} from '../model/types';

export const useAllocateBudgets = (requestId: string) => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation({
    mutationFn: async (data: AllocateBudgetsInput) => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to allocate budgets');
      }

      // Build slug-based endpoint: /playbooks/{playbook_slug}/cross-utilization/{requestId}/allocate
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'cross-utilization', `${requestId}/allocate`);

      const response = await fetchClient(endpoint, {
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
      queryClient.invalidateQueries({ queryKey: ['cross-util-request', playbookSlug, requestId] });
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['available-budgets'] });
    },
  });
};

