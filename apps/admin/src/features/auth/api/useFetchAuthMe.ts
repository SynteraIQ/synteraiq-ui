import { AuthMeResponse } from '@/src/features/auth/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useFetchAuthMe = () => {
  return useMutation<AuthMeResponse, Error>({
    mutationFn: async () => {
      // Use real API endpoint
      const response = await fetchClient('/core/accounts/auth/me', {
        method: 'GET',
        authRequired: true,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to fetch user info');
      }

      return response;
    },
  });
};