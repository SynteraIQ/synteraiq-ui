import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/utils/api';
import { QuickLoginParams, QuickLoginResponse } from '@/types/auth';

export const useMutateQuickLogin = () => {
  return useMutation<QuickLoginResponse, Error, QuickLoginParams>({
    mutationFn: async ({ email }) => {

      // return {
      //   "access_token": "string",
      //   user: {
      //     id: "gello"
      //   }
      // }

      const response = await fetchClient('/auth/quick-login', {
        method: 'POST',
        body: JSON.stringify({ email }),
        authRequired: false, // Quick login does not require auth
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || 'Failed to quick login');
      }

      const data = await response.json();
      return data;
    },
  });
};