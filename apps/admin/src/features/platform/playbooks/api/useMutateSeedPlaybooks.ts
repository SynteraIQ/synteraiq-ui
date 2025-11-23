import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { SeedPlaybooksResponse } from '@synteraiq/compliance-iq';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

/**
 * Hook to seed native playbooks (system admin only)
 * @returns Mutation function to seed native playbooks
 */
export function useMutateSeedPlaybooks() {
    const queryClient = useQueryClient();

    return useMutation<SeedPlaybooksResponse>({
        mutationFn: async () => {
            const response = await fetchClient('/core/playbooks/seed', {
                method: 'POST',
            });

            if (!response.ok) {
                throw new Error('Failed to seed native playbooks');
            }

            const result = await response.json();
            return parseItemResponse<SeedPlaybooksResponse>(result);
        },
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
