import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface AssignMemberRequest {
    workspaceId: string;
    userId: string;
    status?: string;
}

export const useMutateAssignWorkspaceMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ workspaceId, userId, status = 'active' }: AssignMemberRequest) => {
            const response = await fetchClient(
                `/core/workspace-memberships/workspaces/${workspaceId}/members`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        user_id: userId,
                        workspace_id: workspaceId,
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
            queryClient.invalidateQueries({ queryKey: ['workspace-members', variables.workspaceId] });
            toast.success('User assigned to workspace successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to assign user to workspace');
        },
    });
};

