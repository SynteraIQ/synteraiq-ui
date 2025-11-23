import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface UpdateStatusRequest {
    workspaceId: string;
    userId: string;
    status: string;
}

export const useMutateUpdateWorkspaceMemberStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ workspaceId, userId, status }: UpdateStatusRequest) => {
            const response = await fetchClient(
                `/core/workspace-memberships/workspaces/${workspaceId}/members/${userId}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({ status }),
                }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to update status' }));
                throw new Error(error.detail);
            }
            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['workspace-members', variables.workspaceId] });
            toast.success('User status updated successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update user status');
        },
    });
};
