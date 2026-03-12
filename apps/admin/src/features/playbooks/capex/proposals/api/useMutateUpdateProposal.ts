import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { buildProposalEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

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
  pm_name?: string;
  proposed_start_date?: string;
  proposed_end_date?: string;
  total_budget?: number;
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
export const useMutateUpdateCapex = (proposalId: string, playbookSlug?: string, workspaceSlug?: string) => {
  const queryClient = useQueryClient();

  // Get playbook context from route
  const { playbookSlug: contextPlaybookSlug } = usePlaybookRoute();

  return useMutation<UpdateCapexResponse, Error, UpdateCapexRequest>({
    mutationKey: ['update-capex', proposalId],
    mutationFn: async (data): Promise<UpdateCapexResponse> => {
      // Use override if provided, otherwise use context
      const effectivePlaybookSlug = playbookSlug || contextPlaybookSlug;

      if (!effectivePlaybookSlug) {
        throw new Error('playbookSlug is required to update a proposal');
      }

      // Build slug-based endpoint
      const endpoint = buildProposalEndpoint(effectivePlaybookSlug, proposalId, workspaceSlug);

      // Update the proposal
      const updateResponse = await fetchClient(endpoint, {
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
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['capex', 'metrics'] });
    },
    onError: (error) => {
      console.error('Failed to update CapEx proposal:', error);
    },
  });
};