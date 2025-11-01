/**
 * useFetchCrossUtilRequests Hook
 * 
 * Fetches list of cross-utilization requests with filters
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { buildPlaybookEndpoint } from '@/src/shared/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/contexts/PlaybookRouteContext';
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
  const { playbookSlug } = usePlaybookRoute();

  return useQuery({
    queryKey: ['cross-util-requests', playbookSlug, filters],
    queryFn: async () => {
      const params = new URLSearchParams();

      if (filters?.status) params.append('status', filters.status);
      if (filters?.type) params.append('type', filters.type);
      if (filters?.workspace_id) params.append('workspace_id', filters.workspace_id);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.page_size) params.append('page_size', filters.page_size.toString());

      const queryString = params.toString();

      // Build slug-based endpoint: /playbooks/{playbook_slug}/cross-utilization
      const endpoint = buildPlaybookEndpoint(playbookSlug, 'cross-utilization');
      const url = `${endpoint}${queryString ? `?${queryString}` : ''}`;

      const response = await fetchClient(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch cross-utilization requests');
      }

      const json = await response.json();
      
      // Backend returns: { data: { items: [...], total, page, page_size } }
      // Transform to expected format: { requests: [...], total, page, page_size }
      const data = {
        requests: json.data?.items || [],
        total: json.data?.total || 0,
        page: json.data?.page || 1,
        page_size: json.data?.page_size || 10,
      };

      return data;
    },
    enabled: enabled && !!playbookSlug,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

