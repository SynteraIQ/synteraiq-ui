import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { PlaybookCreateRequest, CreatePlaybookResponse } from '@synteraiq/compliance-iq';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

/**
 * Hook to create a new playbook
 * @returns Mutation function to create playbook
 */
export function useMutateCreatePlaybook() {
    const queryClient = useQueryClient();

    return useMutation<CreatePlaybookResponse, Error, PlaybookCreateRequest>({
        mutationFn: async (data) => {
            const response = await fetchClient('/core/playbooks', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to create playbook');
            }

            const result = await response.json();
            return parseItemResponse<CreatePlaybookResponse>(result);
        },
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
