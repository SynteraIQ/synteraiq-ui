import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';

interface UpdateRoleData {
    name: string;
    description: string;
    permissions: string[];
    is_system_role: boolean;
    is_active: boolean;
}

export const useMutateUpdateRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ roleId, data }: { roleId: string; data: UpdateRoleData }) => {
            const client = getComplianceIQClient();
            return client.roles.update(roleId, data);
        },
        onSuccess: () => {
            // Invalidate roles query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['roles'] });
        },
    });
};