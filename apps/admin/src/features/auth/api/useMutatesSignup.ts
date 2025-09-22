import { SignupRequest, SignupResponse } from '@/src/features/auth/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useMutateSignup = () => {
  return useMutation<SignupResponse, Error, SignupRequest>({
    mutationFn: async (signupData) => {
      const response = await fetchClient('/core/accounts/public/signup', {
        method: 'POST',
        body: JSON.stringify(signupData),
        authRequired: false,
        showNetworkErrorToast: true,
        timeout: 100000,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Signup failed');
      }

      const data: SignupResponse = await response.json();

      return data;
    },
  });
};