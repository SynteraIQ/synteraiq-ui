import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { Proposal } from '@/src/features/proposals/model/types';

export interface FetchCapexProposalsParams {
  id?: string;
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
}

export interface FetchCapexProposalsResponse {
  items: Proposal[];  // Changed from proposals to items to match backend
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next?: boolean;
  has_prev?: boolean;
}



export const useFetchCapexProposals = (params: FetchCapexProposalsParams = {}) => {
  const { page = 1, pageSize = 10, status, search } = params;

  return useQuery<FetchCapexProposalsResponse>({
    queryKey: ['capex-proposals', page, pageSize, status, search],
    queryFn: async () => {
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