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
      const response = await fetchClient('/finance/approval-matrices/chains');
      
      if (!response.ok) {
        throw new Error('Failed to fetch approval chains');
      }
      
      const result = await response.json();
      
      // Backend returns ApprovalChainListResponse directly (not wrapped)
      return result as ApprovalChainListResponse;
    },
  });
};

