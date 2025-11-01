import { UpdateWorkspaceRequest } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';

export function useMutateUpdateWorkspace() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'workspaces', 'update'],
        mutationFn: ({ id, data }: { id: string; data: UpdateWorkspaceRequest }) =>
            client.workspaces.update(id, data),
        onSuccess: (_, { id }) => {
            // Invalidate specific workspace query
            queryClient.invalidateQueries({ queryKey: ['workspace', id] });
            // Invalidate workspaces list
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
        },
        onError: (error) => {
            console.error('Failed to update workspace:', error);
        }
    });
}