import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface ApproveRequestParams {
  id: string;
  proposal_name?: string;
}

export const useMutateApproveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, ApproveRequestParams>({
    mutationFn: async ({ id }) => {
      const response = await fetchClient(`/finance/capex/approvals/requests/${id}/approve`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || 'Failed to approve request');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
};