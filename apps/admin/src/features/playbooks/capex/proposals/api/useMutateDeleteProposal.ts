import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { buildProposalEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

export interface DeleteProposalParams {
  proposalId: string;
  playbookSlug?: string;
  workspaceSlug?: string;
}

export const useMutateDeleteProposal = () => {
  const queryClient = useQueryClient();

  // Get playbook context from route
  const { playbookSlug: contextPlaybookSlug } = usePlaybookRoute();

  return useMutation<void, Error, DeleteProposalParams>({
    mutationFn: async ({ proposalId, playbookSlug: overridePlaybookSlug, workspaceSlug }) => {
      // Use override if provided, otherwise use context
      const playbookSlug = overridePlaybookSlug || contextPlaybookSlug;

      if (!playbookSlug) {
        throw new Error('playbookSlug is required to delete a proposal');
      }

      // Build slug-based endpoint
      const endpoint = buildProposalEndpoint(playbookSlug, proposalId, workspaceSlug);

      const response = await fetchClient(endpoint, {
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
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
};

