import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface AssignMemberRequest {
    accountId: string;
    userId: string;
    roleHint?: string;
    status?: string;
}

export const useMutateAssignAccountMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ accountId, userId, roleHint = 'member', status = 'active' }: AssignMemberRequest) => {
            const response = await fetchClient(
                `/core/account-memberships/accounts/${accountId}/members`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        user_id: userId,
                        account_id: accountId,
                        role_hint: roleHint,
                        status,
                    }),
                }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to assign user' }));
                throw new Error(error.detail);
            }
            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['account-members', variables.accountId] });
            toast.success('User assigned to account successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to assign user to account');
        },
    });
};
