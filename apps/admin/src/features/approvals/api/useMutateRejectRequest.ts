import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface RejectRequestParams {
  id: string;
  proposal_name?: string;
}

export const useMutateRejectRequest = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, RejectRequestParams>({
    mutationFn: async ({ id }) => {
      const response = await fetchClient(`/finance/capex/approvals/requests/${id}/reject`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || 'Failed to reject request');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
};