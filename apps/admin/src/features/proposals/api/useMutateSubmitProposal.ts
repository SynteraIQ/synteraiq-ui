import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * Hook for submitting an existing draft proposal
 * Note: For creating and submitting in one atomic operation, use useMutateCreateAndSubmitCapex
 * which calls the /finance/capex/proposals/create-and-submit endpoint
 */
export const useMutateSubmitProposal = () => {
  const queryClient = useQueryClient();

  return useMutation<any, Error, { proposalId: string; notes?: string }>({
    mutationKey: ['submit-proposal'],
    mutationFn: async ({ proposalId, notes }) => {
      const response = await fetchClient(`/finance/capex/proposals/${proposalId}/submit`, {
        method: 'POST',
        body: notes ? JSON.stringify({ notes }) : undefined,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to submit proposal');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate proposals list to refresh the data
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
    },
  });
};