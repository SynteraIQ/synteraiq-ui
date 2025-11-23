import { LoginRequest, LoginResponse } from '@/src/features/platform/auth/model/types';
import { useMutation } from '@tanstack/react-query';
import { mutateLogin } from './auth-api';

export const useMutateLogin = () => {
  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: mutateLogin,
  });
};