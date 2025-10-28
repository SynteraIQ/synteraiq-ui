import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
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
  return useQuery({
    queryKey: ['cross-util-by-proposal', proposalId],
    queryFn: async () => {
      const response = await fetchClient(`/finance/cross-utilization/by-proposal/${proposalId}`, {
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
    enabled: enabled && !!proposalId,
    staleTime: 30 * 1000, // 30 seconds
    retry: false, // Don't retry on 404
  });
};

