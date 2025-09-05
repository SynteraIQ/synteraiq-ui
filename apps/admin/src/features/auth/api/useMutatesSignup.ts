import { SignupRequest, SignupResponse } from '@/src/features/auth/model/types';
import { useMutation } from '@tanstack/react-query';

export const useMutateSignup = () => {
  return useMutation<SignupResponse, Error, SignupRequest>({
    mutationFn: async ({ email, password }) => {
      // const response = await fetchClient('/auth/signup', {
      //   method: 'POST',
      //   body: JSON.stringify({ email, password }),
      //   authRequired: false, 
      // });

      // mock the signup: 

      return {
        success: false,
        message: "Signup successful",
      };

      // if (!response.ok) {
      //   const errorData = await response.json().catch(() => null);
      //   throw new Error(errorData?.detail || errorData?.message || 'Signup failed');
      // }

      // const data = await response.json();
      // return data;
    },
  });
};