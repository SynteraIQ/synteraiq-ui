import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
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
            const response = await fetchClient(
                `/core/account-memberships/accounts/${accountId}/members/${userId}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({ role_hint: roleHint }),
                }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to update role' }));
                throw new Error(error.detail);
            }
            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['account-members', variables.accountId] });
            toast.success('User role updated successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update user role');
        },
    });
};
