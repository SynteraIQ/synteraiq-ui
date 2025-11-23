import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface AssignRoleRequest {
    userId: string;
    roleId: string;
    accountId: string;
}

export const useMutateAssignUserRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, roleId, accountId }: AssignRoleRequest) => {
            const response = await fetchClient(
                `/core/user-roles/assign`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        user_id: userId,
                        role_id: roleId,
                        scope: 'account',
                        account_id: accountId,
                    }),
                }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to assign role' }));
                throw new Error(error.detail);
            }
            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['user-roles', variables.userId] });
            queryClient.invalidateQueries({ queryKey: ['role-users', variables.roleId] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['roles'] });
            toast.success('Role assigned successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to assign role');
        },
    });
};

