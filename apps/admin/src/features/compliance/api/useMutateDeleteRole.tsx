import { DeleteRoleResponse } from '@synteraiq/compliance-iq';
import { useMutation } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { useQueryClient } from '@tanstack/react-query';

export const useMutateDeleteRole = () => {
  const queryClient = useQueryClient();
  return useMutation<DeleteRoleResponse, Error, string>({
    mutationFn: (roleId: string) => getComplianceIQClient().roles.delete(roleId),
    mutationKey: ['compliance', 'roles', 'delete'],
    onSuccess: () => {
      // Invalidate and refetch roles
      queryClient.invalidateQueries({ queryKey: ['compliance', 'roles'] });
    },
  });
};