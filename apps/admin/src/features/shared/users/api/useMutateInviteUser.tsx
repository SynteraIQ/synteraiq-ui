import { InviteUserRequest, InviteUserResponse } from '@synteraiq/compliance-iq';
import { useMutation } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { useQueryClient } from '@tanstack/react-query';

export const useMutateInviteUser = () => {
  const queryClient = useQueryClient();
  return useMutation<InviteUserResponse, Error, InviteUserRequest>({
    mutationFn: (data: InviteUserRequest) => getComplianceIQClient().users.invite(data),
    mutationKey: ['compliance', 'users', 'invite'],
    onSuccess: () => {
      // Invalidate and refetch users
      queryClient.invalidateQueries({ queryKey: ['compliance', 'users'] });
    },
  });
};