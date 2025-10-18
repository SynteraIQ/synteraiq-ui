/**
 * Fetch available connector definitions (marketplace)
 */

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import type { ConnectorDefinition } from '../model/types';

interface FetchConnectorDefinitionsResponse {
  connectors: ConnectorDefinition[];
  total: number;
}

export function useFetchConnectorDefinitions(category?: string) {
  return useQuery({
    queryKey: ['connector-definitions', category],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (category && category !== 'all') {
        params.append('category', category);
      }
      
      const url = `/connectors/definitions${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiClient.get<FetchConnectorDefinitionsResponse>(url, {
        authRequired: true, // Authentication required
      });
      
      return response.data.connectors;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

