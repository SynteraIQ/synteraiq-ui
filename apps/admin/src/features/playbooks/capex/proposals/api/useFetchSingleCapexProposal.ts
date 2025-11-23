import { Proposal } from '@/src/features/playbooks/capex/proposals/model/types';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { buildProposalEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

interface GetSingleCapexProposalResponse {
  proposal: Proposal;
}

export interface GetSingleCapexProposalParams {
  id: string;
  playbookSlug?: string; // Optional override for playbook slug
  workspaceSlug?: string; // Optional workspace slug
}


export const useFetchSingleCapexProposal = (params: GetSingleCapexProposalParams & { enabled?: boolean }) => {
  const { id, playbookSlug: overridePlaybookSlug, workspaceSlug, enabled = true } = params;

  // Get playbook context from route
  const { playbookSlug: contextPlaybookSlug } = usePlaybookRoute();

  // Use override if provided, otherwise use context
  const playbookSlug = overridePlaybookSlug || contextPlaybookSlug;

  return useQuery<Proposal>({
    queryKey: ['capex-proposal', playbookSlug, id],
    enabled: enabled && !!id && !!playbookSlug,
    queryFn: async () => {
      // Build slug-based endpoint
      const endpoint = buildProposalEndpoint(playbookSlug, id, workspaceSlug);

      const response = await fetchClient(endpoint);


      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposal');
      }

      const responseData = await response.json();
      
      // Backend may wrap response in { data: {...} }
      const data: Proposal = responseData.data || responseData;

      return data;
    },
  });
};