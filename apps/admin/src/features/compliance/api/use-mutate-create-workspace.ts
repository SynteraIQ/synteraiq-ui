import { CreateWorkspaceRequest } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { WORKSPACES_CACHE_KEY } from '@/src/hooks/useWorkspacesCache';

export function useMutateCreateWorkspace() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'workspaces', 'create'],
        mutationFn: ({ data }: { data: CreateWorkspaceRequest }) =>
            client.workspaces.create(data),
        onSuccess: () => {
            // Invalidate centralized workspace cache
            queryClient.invalidateQueries({ queryKey: WORKSPACES_CACHE_KEY });
            // Invalidate old queries for backward compatibility
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
        },
        onError: (error) => {
            console.error('Failed to create workspace:', error);
        }
    });
}