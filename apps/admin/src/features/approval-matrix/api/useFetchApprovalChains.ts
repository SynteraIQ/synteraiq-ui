/**
 * useFetchApprovalChains Hook
 * 
 * React Query hook to fetch all approval chains
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { ApprovalChainListResponse } from '../model/types';

export const useFetchApprovalChains = () => {
  return useQuery({
    queryKey: ['approval-chains'],
    queryFn: async () => {
      const response = await fetchClient<{ success: boolean; data: ApprovalChainListResponse }>(
        '/finance/approval-matrices/chains'
      );
      return response.data;
    },
  });
};

