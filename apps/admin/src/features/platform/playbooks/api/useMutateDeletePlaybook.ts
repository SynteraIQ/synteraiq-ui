import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { DeletePlaybookResponse } from '@synteraiq/compliance-iq';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

/**
 * Hook to delete a playbook
 * @returns Mutation function to delete playbook
 */
export function useMutateDeletePlaybook() {
    const queryClient = useQueryClient();

    return useMutation<DeletePlaybookResponse, Error, { id: string }>({
        mutationFn: async ({ id }) => {
            const response = await fetchClient(`/core/playbooks/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete playbook');
            }

            const result = await response.json();
            return parseItemResponse<DeletePlaybookResponse>(result);
        },
        onSuccess: (data) => {
            // Invalidate playbooks list to refetch
            queryClient.invalidateQueries({ queryKey: ['playbooks'] });
            toast.success(data.message || 'Playbook deleted successfully');
        },
        onError: (error: any) => {
            const message = error.response?.data?.detail || 'Failed to delete playbook';
            toast.error(message);
        }
    });
}
