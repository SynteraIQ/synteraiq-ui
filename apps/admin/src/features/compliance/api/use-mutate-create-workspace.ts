import { CreateWorkspaceRequest } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';

export function useMutateCreateWorkspace() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'workspaces', 'create'],
        mutationFn: ({ data }: { data: CreateWorkspaceRequest }) =>
            client.workspaces.create(data),
        onSuccess: (response, variables) => {
            // Invalidate user queries to refetch updated data
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
        },
        onError: (error) => {
            console.error('Failed to create workspace:', error);
        }
    });
}