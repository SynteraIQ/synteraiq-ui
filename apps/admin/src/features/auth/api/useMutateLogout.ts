import { mutateLogout } from './auth-api';
import { useMutation } from '@tanstack/react-query';

export const useMutateLogout = () => {
  return useMutation<boolean, Error, void>({
    mutationFn: mutateLogout,
  });
};