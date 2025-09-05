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

      

      // THIS MOCK DATA IS TO SIMULATE THE RESPONSE FROM THE ENDPOINT WHEN THE USER IS CREATED FOR THE FIRST TIME, NO ACCOUNT_ID
      return {

        success: true,
        data: {
          id: "1",
          email: "test@example.com",
          first_name: "John",
          last_name: "Doe",
          // account_id: 'asdasd', // Uncoment this to show the iq panels
        },
        message: "success",
        timestamp: "2025-09-05T18:08:59.000Z",
      };
    },
  });
};