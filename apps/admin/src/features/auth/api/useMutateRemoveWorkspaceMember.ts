import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

interface RemoveMemberRequest {
    workspaceId: string;
    userId: string;
}

export const useMutateRemoveWorkspaceMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ workspaceId, userId }: RemoveMemberRequest) => {
            await apiClient.delete(
                `/core/workspace-memberships/workspaces/${workspaceId}/members/${userId}`
            );
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['workspace-members', variables.workspaceId] });
            toast.success('User removed from workspace successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to remove user from workspace');
        },
    });
};

