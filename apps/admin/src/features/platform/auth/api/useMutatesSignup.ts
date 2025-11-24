import { SignupRequest, SignupResponse } from '@/src/features/platform/auth/model/types';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useMutateSignup = () => {
  return useMutation<SignupResponse, Error, SignupRequest>({
    mutationFn: async (signupData) => {
      console.log('[useMutateSignup] Signup mutation called with data:', signupData);
      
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

      // Debug: Log signup response from backend
      console.log("=== SIGNUP RESPONSE FROM BACKEND ===");
      console.log("Full response:", JSON.stringify(data, null, 2));
      console.log("User permissions:", data.user?.permissions);
      console.log("User roles:", data.user?.roles);
      console.log("IQ Modules:", data.iq_modules);

      // Check if user has write permissions
      const hasWritePerms = data.user?.permissions?.some((p: string) =>
        p.includes('.create') ||
        p.includes('.update') ||
        p.includes('.delete') ||
        p.includes('.approve')
      );
      console.log("Has write permissions:", hasWritePerms);
      console.log("====================================");

      return data;
    },
  });
};