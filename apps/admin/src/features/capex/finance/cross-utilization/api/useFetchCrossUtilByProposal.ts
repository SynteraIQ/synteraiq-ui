import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { buildPlaybookEndpoint } from '@/src/shared/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/contexts/PlaybookRouteContext';
import { CrossUtilizationRequest } from '../model/types';

interface UseFetchCrossUtilByProposalOptions {
  proposalId: string;
  enabled?: boolean;
}

/**
 * Fetch cross-utilization request by proposal ID.
 * Returns 404 if no cross-util exists (normal for non-cross-util proposals).
 */
export const useFetchCrossUtilByProposal = ({
  proposalId,
  enabled = true
}: UseFetchCrossUtilByProposalOptions) => {
  const { playbookSlug } = usePlaybookRoute();

  return useQuery({
    queryKey: ['cross-util-by-proposal', playbookSlug, proposalId],
    queryFn: async () => {
      if (!playbookSlug) {
        throw new Error('playbookSlug is required to fetch cross-utilization by proposal');
      }

      // Build slug-based endpoint: /playbooks/{playbook_slug}/cross-utilization/by-proposal/{proposalId}
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'cross-utilization', `by-proposal/${proposalId}`);

      const response = await fetchClient(endpoint, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          // No cross-util for this proposal (normal case)
          return null;
        }
        throw new Error('Failed to fetch cross-utilization request');
      }

      const json = await response.json();
      return json.data as CrossUtilizationRequest;
    },
    enabled: enabled && !!proposalId && !!playbookSlug,
    staleTime: 30 * 1000, // 30 seconds
    retry: false, // Don't retry on 404
  });
};

