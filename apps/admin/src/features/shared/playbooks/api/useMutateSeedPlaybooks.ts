import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { toast } from 'sonner';
import type { SeedPlaybooksResponse } from '@synteraiq/compliance-iq';

/**
 * Hook to seed native playbooks (system admin only)
 * @returns Mutation function to seed native playbooks
 */
export function useMutateSeedPlaybooks() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation<SeedPlaybooksResponse>({
        mutationFn: () => client.playbooks.seed(),
        onSuccess: (data) => {
            // Invalidate playbooks list to show newly seeded playbooks
            queryClient.invalidateQueries({ queryKey: ['playbooks'] });
            toast.success(data.message || 'Native playbooks seeded successfully');
        },
        onError: (error: any) => {
            const message = error.response?.data?.detail || 'Failed to seed native playbooks';
            toast.error(message);
        }
    });
}
