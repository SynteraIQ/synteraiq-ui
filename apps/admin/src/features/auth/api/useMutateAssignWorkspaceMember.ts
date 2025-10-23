import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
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
            const response = await apiClient.post(
                `/core/workspace-memberships/workspaces/${workspaceId}/members`,
                {
                    user_id: userId,
                    workspace_id: workspaceId,
                    status,
                }
            );
            return response.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['workspace-members', variables.workspaceId] });
            toast.success('User assigned to workspace successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to assign user to workspace');
        },
    });
};

