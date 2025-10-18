/**
 * Create a new connector connection
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import type { CreateConnectionRequest, ConnectorInstance } from '../model/types';

export function useMutateCreateConnection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: CreateConnectionRequest) => {
      const response = await apiClient.post<ConnectorInstance>(
        '/connectors/instances',
        request
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch connector instances
      queryClient.invalidateQueries({ queryKey: ['connector-instances'] });
    },
  });
}

