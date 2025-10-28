import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export interface UpdateCapexRequest {
  name: string;
  description: string;
  justification: string;
  payback_roi?: string;
  proposal_no?: string;
  category: string;
  aop_project_id?: string;
  amount: number;
  cost_breakdown?: string;
  status?: string;
  cross_util_type?: 'internal' | 'external' | 'none';
  cross_util_initiator_selections?: Array<{
    project_id: string;
    project_name: string;
    amount: number;
  }>;
}

export interface UpdateCapexResponse {
  success: boolean;
  id: string;
  proposal_no: string;
  name: string;
  status: string;
  updated_at?: string;
}

/**
 * Hook to update an existing CapEx proposal
 */
export const useMutateUpdateCapex = (proposalId: string) => {
  const queryClient = useQueryClient();

  return useMutation<UpdateCapexResponse, Error, UpdateCapexRequest>({
    mutationKey: ['update-capex', proposalId],
    mutationFn: async (data): Promise<UpdateCapexResponse> => {
      // Update the proposal
      const updateResponse = await fetchClient(`/finance/capex/proposals/${proposalId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });

      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        const errorMessage = typeof errorData.message === 'string' ? errorData.message : 'Failed to update CapEx proposal';
        throw new Error(errorMessage);
      }

      const updatedProposal = await updateResponse.json();
      return updatedProposal;
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['capex-proposal', proposalId] });
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
      queryClient.invalidateQueries({ queryKey: ['capex', 'metrics'] });

      console.log(`✅ Proposal ${data.proposal_no} updated successfully`);
    },
    onError: (error) => {
      console.error('Failed to update CapEx proposal:', error);
    },
  });
};