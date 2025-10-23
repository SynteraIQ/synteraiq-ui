import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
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
            const response = await apiClient.put(
                `/core/workspace-memberships/workspaces/${workspaceId}/members/${userId}`,
                { status }
            );
            return response.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['workspace-members', variables.workspaceId] });
            toast.success('User status updated successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to update user status');
        },
    });
};

