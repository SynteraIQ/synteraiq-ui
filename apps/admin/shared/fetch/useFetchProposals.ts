import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { getToken } from '../../lib/api';
import { Proposal } from '../../app/capex-proposal/types';

interface FetchProposalsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  department?: string;
  search?: string;
}

interface ProposalsResponse {
  items: Proposal[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const useFetchProposals = (params: FetchProposalsParams = {}) => {
  const { page = 1, pageSize = 10, status, department, search } = params;

  return useQuery<ProposalsResponse>({
    queryKey: ['capex-proposals', page, pageSize, status, department, search],
    queryFn: async () => {
      const token = await getToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }

      const queryParams = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(status && { status }),
        ...(department && { department }),
        ...(search && { search }),
      });

      const response = await fetch(`${env.API_URL}/capex/proposals?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposals');
      }

      const data = await response.json();
      return data;
    },
  });
};