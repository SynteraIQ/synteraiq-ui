import { GetCapexProposalsParams, GetCapexProposalsResponse } from '@/types/capex/get-capex';
import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

export const useFetchCapexProposals = (params: GetCapexProposalsParams = {}) => {
  const { page = 1, pageSize = 10, status, search } = params;

  return useQuery<GetCapexProposalsResponse>({
    queryKey: ['capex-proposals', page, pageSize, status, search],
    queryFn: async () => {
      return []

      const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(status && { status }),
        ...(search && { search }),
      });

      const response = await fetchClient(`/finance/capex/proposals?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposals');
      }

      const data = await response.json();

      return data;
    },
  });
};