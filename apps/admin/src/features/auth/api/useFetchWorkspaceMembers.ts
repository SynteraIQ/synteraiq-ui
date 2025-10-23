import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';

interface WorkspaceMembership {
    workspace_id: string;
    user_id: string;
    status: string;
    joined_at: string;
    created_at: string;
    updated_at: string;
    created_by?: string;
    updated_by?: string;
    attributes: Record<string, any>;
}

interface WorkspaceMembersResponse {
    items: WorkspaceMembership[];
    total: number;
    count: number;
}

export const useFetchWorkspaceMembers = (workspaceId: string, enabled: boolean = true) => {
    return useQuery<WorkspaceMembersResponse>({
        queryKey: ['workspace-members', workspaceId],
        queryFn: async () => {
            const response = await apiClient.get(
                `/core/workspace-memberships/workspaces/${workspaceId}/members`
            );
            return response.data;
        },
        enabled: enabled && !!workspaceId,
    });
};

