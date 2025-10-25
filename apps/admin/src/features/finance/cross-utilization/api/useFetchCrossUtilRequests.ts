/**
 * useFetchCrossUtilRequests Hook
 * 
 * Fetches list of cross-utilization requests with filters
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type {
  CrossUtilizationRequest,
  CrossUtilFilters,
} from '../model/types';

interface UseFetchCrossUtilRequestsOptions {
  filters?: CrossUtilFilters;
  enabled?: boolean;
}

export const useFetchCrossUtilRequests = (
  options: UseFetchCrossUtilRequestsOptions = {}
) => {
  const { filters, enabled = true } = options;

  return useQuery({
    queryKey: ['cross-util-requests', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      if (filters?.status) params.append('status', filters.status);
      if (filters?.type) params.append('type', filters.type);
      if (filters?.playbook_id) params.append('playbook_id', filters.playbook_id);
      if (filters?.workspace_id) params.append('workspace_id', filters.workspace_id);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.page_size) params.append('page_size', filters.page_size.toString());

      const queryString = params.toString();
      const url = `/finance/cross-utilization${queryString ? `?${queryString}` : ''}`;

      const response = await fetchClient(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch cross-utilization requests');
      }

      const data: {
        requests: CrossUtilizationRequest[];
        total: number;
        page: number;
        page_size: number;
      } = await response.json();

      return data;
    },
    enabled,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

