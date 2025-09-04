import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useMutateLogout = () => {
  return useMutation<boolean, Error, void>({
    mutationFn: async () => {
      const response = await fetchClient('/auth/logout', {
        method: 'POST',
      });

      const data = await response.json();

      // Quick login response received
      if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Logout failed');
      }

      return true;
    },
  });
};