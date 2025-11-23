import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UpdateUserRequest, UpdateUserResponse } from '@synteraiq/compliance-iq';
import { toast } from 'sonner';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

/**
 * Hook to update a user via the API
 * @returns Mutation object for updating a user
 */
export function useMutateUpdateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'users', 'update'],
        mutationFn: async ({ userId, data }: { userId: string; data: UpdateUserRequest }) => {
            const response = await fetchClient(`/core/users/${userId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to update user');
            }

            const result = await response.json();
            return parseItemResponse<UpdateUserResponse>(result);
        },
        onSuccess: (response, variables) => {
            // Invalidate user queries to refetch updated data
            queryClient.invalidateQueries({ queryKey: ['user', variables.userId] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
        onError: (error) => {
            console.error('Failed to update user:', error);
            toast.error('Failed to update user', {
                description: 'Please try again or contact support if the issue persists.'
            });
        }
    });
}