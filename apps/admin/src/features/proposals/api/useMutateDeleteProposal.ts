import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

export interface DeleteProposalParams {
  proposalId: string;
}

export const useMutateDeleteProposal = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, DeleteProposalParams>({
    mutationFn: async ({ proposalId }) => {
      const response = await fetchClient(`/finance/capex/proposals/${proposalId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.detail?.message || errorData?.message || 'Failed to delete proposal';
        throw new Error(errorMessage);
      }
    },
    onSuccess: (_, variables) => {
      // Invalidate proposals list to refresh
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
    },
  });
};

