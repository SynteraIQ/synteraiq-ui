import { UpdateWorkspaceRequest } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { WORKSPACES_CACHE_KEY } from '@/src/hooks/useWorkspacesCache';

export function useMutateUpdateWorkspace() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'workspaces', 'update'],
        mutationFn: ({ id, data }: { id: string; data: UpdateWorkspaceRequest }) =>
            client.workspaces.update(id, data),
        onSuccess: (_, { id }) => {
            // Invalidate centralized workspace cache
            queryClient.invalidateQueries({ queryKey: WORKSPACES_CACHE_KEY });
            // Invalidate specific workspace query
            queryClient.invalidateQueries({ queryKey: ['workspace', id] });
            // Invalidate old queries for backward compatibility
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
        },
        onError: (error) => {
            console.error('Failed to update workspace:', error);
        }
    });
}