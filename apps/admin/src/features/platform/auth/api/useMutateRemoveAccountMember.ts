import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface RemoveMemberRequest {
    accountId: string;
    userId: string;
}

export const useMutateRemoveAccountMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ accountId, userId }: RemoveMemberRequest) => {
            const response = await fetchClient(
                `/core/account-memberships/accounts/${accountId}/members/${userId}`,
                { method: 'DELETE' }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to remove user' }));
                throw new Error(error.detail);
            }
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['account-members', variables.accountId] });
            toast.success('User removed from account successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to remove user from account');
        },
    });
};
