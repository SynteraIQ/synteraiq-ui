import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { toast } from 'sonner';
import type { PlaybookCreateRequest, CreatePlaybookResponse } from '@synteraiq/compliance-iq';

/**
 * Hook to create a new playbook
 * @returns Mutation function to create playbook
 */
export function useMutateCreatePlaybook() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation<CreatePlaybookResponse, Error, PlaybookCreateRequest>({
        mutationFn: (data) => client.playbooks.create(data),
        onSuccess: (data) => {
            // Invalidate playbooks list to refetch
            queryClient.invalidateQueries({ queryKey: ['playbooks'] });
            toast.success(data.message || 'Playbook created successfully');
        },
        onError: (error: any) => {
            const message = error.response?.data?.detail || 'Failed to create playbook';
            toast.error(message);
        }
    });
}
