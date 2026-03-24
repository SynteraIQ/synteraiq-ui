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
  cost_breakdown?: string | Record<string, unknown>;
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
  files?: File[];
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
      const effectivePlaybookSlug = playbookSlug || contextPlaybookSlug;

      if (!effectivePlaybookSlug) {
        throw new Error('playbookSlug is required to update a proposal');
      }

      // Separate files from JSON payload (PATCH is JSON-only)
      const { files, ...jsonPayload } = data;

      const endpoint = buildProposalEndpoint(effectivePlaybookSlug, proposalId, workspaceSlug);

      const updateResponse = await fetchClient(endpoint, {
        method: 'PATCH',
        body: JSON.stringify(jsonPayload),
      });

      if (!updateResponse.ok) {
        const errorData = await updateResponse.json();
        const errorMessage = typeof errorData.message === 'string' ? errorData.message : 'Failed to update CapEx proposal';
        throw new Error(errorMessage);
      }

      const updatedProposal = await updateResponse.json();

      // Upload new attachments via the per-proposal attachment endpoint
      if (files && files.length > 0) {
        const attachEndpoint = buildProposalEndpoint(effectivePlaybookSlug, `${proposalId}/attachments`, workspaceSlug);
        for (const file of files) {
          const formData = new FormData();
          formData.append('file', file);
          await fetchClient(attachEndpoint, {
            method: 'POST',
            body: formData,
          });
        }
      }

      return updatedProposal;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['capex-proposal'] });
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['capex', 'metrics'] });
      queryClient.invalidateQueries({ queryKey: ['proposal-attachments'] });
    },
    onError: (error) => {
      console.error('Failed to update CapEx proposal:', error);
    },
  });
};