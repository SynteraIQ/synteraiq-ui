import { CreateWorkspaceRequest, CreateWorkspaceResponse } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

export function useMutateCreateWorkspace() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'workspaces', 'create'],
        mutationFn: async ({ data }: { data: CreateWorkspaceRequest }) => {
            const response = await fetchClient('/core/workspaces', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to create workspace');
            }

            const result = await response.json();
            return parseItemResponse<CreateWorkspaceResponse>(result);
        },
        onSuccess: () => {
            // Invalidate user queries to refetch updated data
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
        },
        onError: (error) => {
            console.error('Failed to create workspace:', error);
        }
    });
}