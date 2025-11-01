/**
 * useCreateCrossUtilRequest Hook
 * 
 * Mutation to create a new cross-utilization request
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { buildPlaybookEndpoint } from '@/src/shared/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/contexts/PlaybookRouteContext';
import type {
  CreateCrossUtilRequestInput,
  CrossUtilizationRequest,
} from '../model/types';

export const useCreateCrossUtilRequest = () => {
  const queryClient = useQueryClient();
  const { playbookSlug } = usePlaybookRoute();

  return useMutation({
    mutationFn: async (data: CreateCrossUtilRequestInput) => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to create cross-utilization request');
      }

      // Build slug-based endpoint: /playbooks/{playbook_slug}/cross-utilization
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'cross-utilization');

      const response = await fetchClient(endpoint, {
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
      queryClient.invalidateQueries({ queryKey: ['cross-util-requests', playbookSlug] });
    },
  });
};

