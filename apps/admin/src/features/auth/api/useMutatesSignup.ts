import { SignupRequest, SignupResponse } from '@/src/features/auth/model/types';
import { useMutation } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { authStorage } from '../utils/auth-storage';

export const useMutateSignup = () => {
  return useMutation<SignupResponse, Error, SignupRequest>({
    mutationFn: async (signupData) => {
      const response = await fetchClient('/core/accounts/public/signup', {
        method: 'POST',
        body: JSON.stringify(signupData),
        authRequired: false,
        showNetworkErrorToast: true,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Signup failed');
      }

      const data: SignupResponse = await response.json();
      
      // Store the access token if signup was successful
      if (data.success && data.data?.tokens?.access_token) {
        authStorage.setAccessToken(data.data.tokens.access_token);
        
        // Store user and account info
        const userInfo = {
          user_id: data.data.user.id,
          email: data.data.user.email,
          first_name: data.data.user.first_name,
          last_name: data.data.user.last_name,
          account_id: data.data.account.id,
          account_slug: data.data.account.slug,
          account_name: data.data.account.name,
        };
        
        // Store user info in localStorage for quick access
        localStorage.setItem('user_info', JSON.stringify(userInfo));
      }
      
      return data;
    },
  });
};