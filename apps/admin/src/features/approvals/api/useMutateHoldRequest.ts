import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface HoldRequestParams {
  id: string;
  proposal_name?: string;
}

export const useMutateHoldRequest = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, HoldRequestParams>({
    mutationFn: async ({ id }) => {
      const response = await fetchClient(`/finance/capex/approvals/requests/${id}/hold`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || 'Failed to put request on hold');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
};