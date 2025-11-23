import { UpdateWorkspaceRequest, UpdateWorkspaceResponse } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

export function useMutateUpdateWorkspace() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'workspaces', 'update'],
        mutationFn: async ({ id, data }: { id: string; data: UpdateWorkspaceRequest }) => {
            const response = await fetchClient(`/core/workspaces/${id}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to update workspace');
            }

            const result = await response.json();
            return parseItemResponse<UpdateWorkspaceResponse>(result);
        },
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