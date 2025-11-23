import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface RemoveMemberRequest {
    workspaceId: string;
    userId: string;
}

export const useMutateRemoveWorkspaceMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ workspaceId, userId }: RemoveMemberRequest) => {
            const response = await fetchClient(
                `/core/workspace-memberships/workspaces/${workspaceId}/members/${userId}`,
                { method: 'DELETE' }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to remove user' }));
                throw new Error(error.detail);
            }
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['workspace-members', variables.workspaceId] });
            toast.success('User removed from workspace successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to remove user from workspace');
        },
    });
};
