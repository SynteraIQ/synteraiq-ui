import { InviteUserRequest, InviteUserResponse } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

export const useMutateInviteUser = () => {
  const queryClient = useQueryClient();
  return useMutation<InviteUserResponse, Error, InviteUserRequest>({
    mutationFn: async (data: InviteUserRequest) => {
      const response = await fetchClient('/core/users/invite', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to invite user');
      }

      const result = await response.json();
      return parseItemResponse<InviteUserResponse>(result);
    },
    mutationKey: ['compliance', 'users', 'invite'],
    onSuccess: () => {
      // Invalidate and refetch users
      queryClient.invalidateQueries({ queryKey: ['compliance', 'users'] });
    },
  });
};