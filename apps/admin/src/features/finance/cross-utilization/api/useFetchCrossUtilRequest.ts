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
      const response = await fetchClient.get<{
        request: CrossUtilizationRequest;
        allocations: CrossUtilizationAllocation[];
      }>(`/finance/cross-utilization/${requestId}`);

      return response;
    },
    enabled: enabled && !!requestId,
    staleTime: 10 * 1000, // 10 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

