import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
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
            const response = await apiClient.post(
                `/core/account-memberships/accounts/${accountId}/members`,
                {
                    user_id: userId,
                    account_id: accountId,
                    role_hint: roleHint,
                    status,
                }
            );
            return response.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['account-members', variables.accountId] });
            toast.success('User assigned to account successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to assign user to account');
        },
    });
};

