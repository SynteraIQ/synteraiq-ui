import { AuthMeResponse } from '@/src/features/shared/auth/model/types';
import { useMutation } from '@tanstack/react-query';
import { fetchAuthMe } from './auth-api';

export const useFetchAuthMe = () => {
  return useMutation<AuthMeResponse, Error>({
    mutationFn: async () => fetchAuthMe(),
  });
};