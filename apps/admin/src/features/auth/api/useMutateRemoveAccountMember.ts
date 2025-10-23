import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

interface RemoveMemberRequest {
    accountId: string;
    userId: string;
}

export const useMutateRemoveAccountMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ accountId, userId }: RemoveMemberRequest) => {
            await apiClient.delete(
                `/core/account-memberships/accounts/${accountId}/members/${userId}`
            );
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['account-members', variables.accountId] });
            toast.success('User removed from account successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to remove user from account');
        },
    });
};

