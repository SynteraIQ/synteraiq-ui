import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { DeleteRoleResponse } from '@synteraiq/compliance-iq';

export const useMutateDeleteRole = () => {
    const queryClient = useQueryClient();

    return useMutation<DeleteRoleResponse, Error, string>({
        mutationFn: async (roleId: string) => {
            const client = getComplianceIQClient();
            return client.roles.delete(roleId);
        },
        onSuccess: () => {
            // Invalidate roles query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['compliance', 'roles'] });
        },
    });
};