import { AuthMeResponse } from '@/src/features/auth/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useFetchAuthMe = () => {
  return useMutation<AuthMeResponse, Error>({
    mutationFn: async () => {
      const response = await fetchClient('/auth/me', {
        method: 'GET',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Failed to fetch auth me');
      }

      return data;
    },
  });
};