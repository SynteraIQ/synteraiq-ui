import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { toast } from 'sonner';
import { WORKSPACES_CACHE_KEY } from '@/src/hooks/useWorkspacesCache';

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
                const detail = errorData?.detail;
                const detailMsg = typeof detail === 'string' ? detail : (typeof detail?.message === 'string' ? detail.message : undefined);
                const blockers = (detail && detail.details && Array.isArray(detail.details.blockers)) ? detail.details.blockers : undefined;
                const blockersFirst = typeof blockers?.[0] === 'string' ? blockers![0] : undefined;
                const topMsg = typeof errorData?.message === 'string' ? errorData.message : undefined;
                const raw = detailMsg || blockersFirst || topMsg || 'Failed to delete workspace';
                const msg = typeof raw === 'string' ? raw : JSON.stringify(raw);
                throw new Error(msg);
            }

            return response.json();
        },
        onSuccess: (_, workspaceId) => {
            // Invalidate centralized workspace cache
            queryClient.invalidateQueries({ queryKey: WORKSPACES_CACHE_KEY });
            // Invalidate old workspace queries for backward compatibility
            queryClient.invalidateQueries({ queryKey: ['workspaces'] });
            // Invalidate specific workspace query
            queryClient.invalidateQueries({ queryKey: ['workspace', workspaceId] });
            toast.success('Workspace deleted successfully');
        },
        onError: (error: any) => {
            const errorMessage = error?.message || 'Failed to delete workspace';
            toast.error(errorMessage);
            // Remove console noise in production; keep minimal logging in dev
            if (process.env.NODE_ENV === 'development') {
                // eslint-disable-next-line no-console
                console.debug('Delete workspace error:', errorMessage);
            }
        }
    });
}