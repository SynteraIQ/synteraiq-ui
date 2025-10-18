/**
 * Execute a connector action
 */

import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import type { ExecuteActionRequest, ExecuteActionResponse } from '../model/types';

export function useMutateExecuteAction() {
  return useMutation({
    mutationFn: async (request: ExecuteActionRequest & { instanceId: string }) => {
      const response = await apiClient.post<ExecuteActionResponse>(
        `/connectors/instances/${request.instanceId}/execute`,
        { 
          action_id: request.action_id,
          parameters: request.parameters 
        }
      );
      return response.data;
    },
  });
}

