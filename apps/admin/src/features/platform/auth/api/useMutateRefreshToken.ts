import { RefreshTokenRequest, RefreshTokenResponse } from '@/src/features/platform/auth/model/types';
import { useMutation } from '@tanstack/react-query';
import { mutateRefreshToken } from './auth-api';

export const useMutateRefreshToken = () => {
  return useMutation<RefreshTokenResponse, Error, RefreshTokenRequest>({
    mutationFn: mutateRefreshToken
  });
};