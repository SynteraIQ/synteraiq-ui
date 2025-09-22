import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

export function useMutateDeleteWorkspace() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'workspaces', 'delete'],
        mutationFn: async (workspaceId: string) => {
            const response = await fetchClient(`/core/workspaces/${workspaceId}?confirmation=confirmed`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.detail || errorData?.message || 'Failed to delete workspace');
            }

            return response.json();
        },
        onSuccess: (_, workspaceId) => {
            // Invalidate workspaces list
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
            // Invalidate specific workspace query
            queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] });
            toast.success('Workspace deleted successfully');
        },
        onError: (error: any) => {
            const errorMessage = error?.message || 'Failed to delete workspace';
            toast.error(errorMessage);
            console.error('Failed to delete workspace:', error);
        }
    });
}