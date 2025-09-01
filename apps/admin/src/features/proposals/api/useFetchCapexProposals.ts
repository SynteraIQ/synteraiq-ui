import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { Proposal } from '@/src/features/proposals/model/types';

export interface FetchCapexProposalsParams {
  id?: string;
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
}

// Backend response wrapper
interface BackendResponse {
  success: boolean;
  data: Proposal[];
  message: string;
  timestamp: string;
  meta: {
    pagination: {
      page: number;
      page_size: number;
      total: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    }
  }
}

// Frontend response interface (normalized)
export interface FetchCapexProposalsResponse {
  items: Proposal[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next?: boolean;
  has_prev?: boolean;
}



export const useFetchCapexProposals = (params: FetchCapexProposalsParams = {}) => {
  const { page = 1, page_size = 10, status, search } = params;

  return useQuery<FetchCapexProposalsResponse>({
    queryKey: ['capex-proposals', page, page_size, status, search],
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
        ...(status && { status }),
        ...(search && { search }),
      });

      const response = await fetchClient(`/finance/capex/proposals?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposals');
      }

      const backendData: BackendResponse = await response.json();

      // Transform backend response to frontend format
      const transformedResponse: FetchCapexProposalsResponse = {
        items: backendData.data || [],
        total: backendData.meta?.pagination?.total || 0,
        page: backendData.meta?.pagination?.page || 1,
        page_size: backendData.meta?.pagination?.page_size || 10,
        total_pages: backendData.meta?.pagination?.total_pages || 1,
        has_next: backendData.meta?.pagination?.has_next || false,
        has_prev: backendData.meta?.pagination?.has_prev || false,
      };

      return transformedResponse;
    },
  });
};