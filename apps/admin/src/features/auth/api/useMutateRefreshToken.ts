import { RefreshTokenRequest, RefreshTokenResponse } from '@/src/features/auth/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useMutateRefreshToken = () => {
  return useMutation<RefreshTokenResponse, Error, RefreshTokenRequest>({
    mutationFn: async ({ refresh_token }) => {
      const response = await fetchClient('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refresh_token }),
        authRequired: false, 
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Refresh token failed');
      }

      return data;
    },
  });
};