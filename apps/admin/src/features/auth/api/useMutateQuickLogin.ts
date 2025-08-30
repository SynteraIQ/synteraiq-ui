import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { QuickLoginParams, QuickLoginResponse } from '@/src/features/auth/model/types';

export const useMutateQuickLogin = () => {
  return useMutation<QuickLoginResponse, Error, QuickLoginParams>({
    mutationFn: async ({ email } = {}) => {
      // Quick login endpoint doesn't actually use email - it always uses test@example.com
      const response = await fetchClient('/auth/quick-login', {
        method: 'POST',
        body: JSON.stringify({}), // Empty body - backend uses test@example.com
        authRequired: false, // Quick login does not require auth
      });

      // Quick login response received
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Quick login failed');
      }

      const data = await response.json();
      return data;
    },
  });
};