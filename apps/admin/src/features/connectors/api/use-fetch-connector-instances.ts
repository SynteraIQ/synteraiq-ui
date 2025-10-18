/**
 * Fetch user's connector instances (connections)
 */

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import type { ConnectorInstance } from '../model/types';

interface FetchConnectorInstancesResponse {
  instances: ConnectorInstance[];
  total: number;
}

export function useFetchConnectorInstances(accountId?: string, workspaceId?: string) {
  return useQuery({
    queryKey: ['connector-instances', accountId, workspaceId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (accountId) params.append('account_id', accountId);
      if (workspaceId) params.append('workspace_id', workspaceId);
      
      const url = `/connectors/instances${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiClient.get<FetchConnectorInstancesResponse>(url);
      
      return response.data.instances;
    },
    enabled: !!accountId,
  });
}

