import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { toast } from 'sonner';
import type { DeletePlaybookResponse } from '@synteraiq/compliance-iq';

/**
 * Hook to delete a playbook
 * @returns Mutation function to delete playbook
 */
export function useMutateDeletePlaybook() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation<DeletePlaybookResponse, Error, { id: string }>({
        mutationFn: ({ id }) => client.playbooks.delete(id),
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
