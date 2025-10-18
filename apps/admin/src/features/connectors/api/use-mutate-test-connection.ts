/**
 * Test a connector connection
 */

import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';

interface TestConnectionResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

export function useMutateTestConnection() {
  return useMutation({
    mutationFn: async (connectionId: string) => {
      const response = await apiClient.post<TestConnectionResponse>(
        `/connectors/instances/${connectionId}/test`
      );
      return response.data;
    },
  });
}

