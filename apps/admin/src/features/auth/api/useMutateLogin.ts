import { LoginRequest, LoginResponse } from '@/src/features/auth/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useMutateLogin = () => {
  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: async ({ email, password }) => {
      // Quick login endpoint doesn't actually use email - it always uses test@example.com
      const response = await fetchClient('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        authRequired: false, // Quick login does not require auth
      });

      // Quick login response received
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Login failed');
      }

      const data = await response.json();
      return data;
    },
  });
};