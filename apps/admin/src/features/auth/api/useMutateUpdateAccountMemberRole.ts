import { useMutation, useQueryClient } from '@tanstack:parameter>
<parameter name="contents">import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

interface UpdateRoleRequest {
    accountId: string;
    userId: string;
    roleHint: string;
}

export const useMutateUpdateAccountMemberRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ accountId, userId, roleHint }: UpdateRoleRequest) => {
            const response = await apiClient.put(
                `/core/account-memberships/accounts/${accountId}/members/${userId}`,
                { role_hint: roleHint }
            );
            return response.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['account-members', variables.accountId] });
            toast.success('User role updated successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to update user role');
        },
    });
};

