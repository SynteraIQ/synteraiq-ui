import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export interface SubmitCapexRequest {
  notes?: string;
}

export interface SubmitCapexResponse {
  id: string;
  proposal_no: string;
  name: string;
  status: string;
  submitted_at: string;
  workflow_instance_id?: string;
}

export const useMutateSubmitCapex = () => {
  const queryClient = useQueryClient();

  return useMutation<SubmitCapexResponse, Error, { proposalId: string; data: SubmitCapexRequest }>({
    mutationFn: async ({ proposalId, data }): Promise<SubmitCapexResponse> => {
      const response = await fetchClient(`/finance/capex/proposals/${proposalId}/submit`, {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to submit CapEx proposal');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch proposal queries
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
    }
  });
};