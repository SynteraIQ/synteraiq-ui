/**
 * useTransferBudget Hook
 * 
 * Mutation to approve and transfer budgets for a cross-utilization request
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { buildPlaybookEndpoint } from '@/src/shared/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/contexts/PlaybookRouteContext';
import type {
  TransferBudgetInput,
  CrossUtilizationRequest,
} from '../model/types';

export const useTransferBudget = (requestId: string) => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation({
    mutationFn: async (data: TransferBudgetInput) => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to transfer budget');
      }

      // Build slug-based endpoint: /playbooks/{playbook_slug}/cross-utilization/{requestId}/transfer
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'cross-utilization', `${requestId}/transfer`);

      const response = await fetchClient(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to transfer budget');
      }

      const result: { request: CrossUtilizationRequest } = await response.json();
      return result.request;
    },
    onSuccess: () => {
      // Invalidate request detail and list
      queryClient.invalidateQueries({ queryKey: ['cross-util-request', playbookSlug, requestId] });
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests', playbookSlug] });
      queryClient.invalidateQueries({ queryKey: ['available-budgets'] });
    },
  });
};

