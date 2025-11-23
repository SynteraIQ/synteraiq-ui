import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface RemoveRoleRequest {
    userId: string;
    roleId: string;
}

export const useMutateRemoveUserRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ userId, roleId }: RemoveRoleRequest) => {
            const response = await fetchClient(
                `/core/user-roles/remove?user_id=${userId}&role_id=${roleId}`,
                {
                    method: 'DELETE',
                }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to remove role' }));
                throw new Error(error.detail);
            }
            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['user-roles', variables.userId] });
            queryClient.invalidateQueries({ queryKey: ['role-users', variables.roleId] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
            queryClient.invalidateQueries({ queryKey: ['roles'] });
            toast.success('Role removed successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to remove role');
        },
    });
};

