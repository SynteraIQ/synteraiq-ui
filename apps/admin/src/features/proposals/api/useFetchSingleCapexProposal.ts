import { Proposal } from '@/src/features/proposals/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

interface GetSingleCapexProposalResponse {
  proposal: Proposal;
}

export interface GetSingleCapexProposalParams {
  id: string;
}


export const useFetchSingleCapexProposal = (params: GetSingleCapexProposalParams & { enabled?: boolean }) => {
  const { id, enabled = true } = params;

  return useQuery<Proposal>({
    queryKey: ['capex-proposal', id],
    enabled: enabled && !!id,
    queryFn: async () => {
      const response = await fetchClient(`/finance/capex/proposals/${id}`);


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