import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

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
            const response = await fetchClient(
                `/core/workspace-memberships/workspaces/${workspaceId}/members`
            );
            if (!response.ok) {
                throw new Error('Failed to fetch workspace members');
            }
            return response.json();
        },
        enabled: enabled && !!workspaceId,
    });
};

