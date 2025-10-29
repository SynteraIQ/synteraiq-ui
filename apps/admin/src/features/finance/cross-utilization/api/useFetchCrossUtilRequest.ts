/**
 * useFetchCrossUtilRequest Hook
 * 
 * Fetches a single cross-utilization request by ID with allocations
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type {
  CrossUtilizationRequest,
  CrossUtilizationAllocation,
} from '../model/types';

interface UseFetchCrossUtilRequestOptions {
  enabled?: boolean;
}

export const useFetchCrossUtilRequest = (
  requestId: string,
  options: UseFetchCrossUtilRequestOptions = {}
) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: ['cross-util-request', requestId],
    queryFn: async () => {
      const response = await fetchClient(`/finance/cross-utilization/${requestId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch cross-utilization request');
      }

      const json = await response.json();
      
      // Backend returns: { data: { ...request fields, allocations: [...] }, message: "..." }
      // Transform to: { request: {...}, allocations: [...] }
      const responseData = json.data;
      const { allocations, ...requestFields } = responseData;
      
      return {
        request: requestFields as CrossUtilizationRequest,
        allocations: (allocations || []) as CrossUtilizationAllocation[],
      };
    },
    enabled: enabled && !!requestId,
    staleTime: 10 * 1000, // 10 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

