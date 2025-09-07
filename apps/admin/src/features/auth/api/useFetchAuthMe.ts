import { AuthMeResponse } from '@/src/features/auth/model/types';
import { fetchClient } from '@/src/utils/api-client';
import { useMutation } from '@tanstack/react-query';

export const useFetchAuthMe = () => {
  return useMutation<AuthMeResponse, Error>({
    mutationFn: async () => {
      // const response = await fetchClient('/auth/me', {
      //   method: 'GET',
      // });

      // const data = await response.json();

      // if (!response.ok) {
      //   throw new Error(data?.detail || data?.message || 'Failed to fetch auth me');
      // }

      // return data;

      

      // Check if account has been created (stored in localStorage after account setup)
      const userInfo = localStorage.getItem('user_info');
      const hasAccountId = userInfo ? JSON.parse(userInfo).account_id : null;
      
      return {
        success: true,
        data: {
          id: "1",
          email: "test@example.com",
          first_name: "John",
          last_name: "Doe",
          // Include account_id if user has completed account setup
          ...(hasAccountId && { account_id: hasAccountId }),
        },
        message: "success",
        timestamp: "2025-09-05T18:08:59.000Z",
      };
    },
  });
};