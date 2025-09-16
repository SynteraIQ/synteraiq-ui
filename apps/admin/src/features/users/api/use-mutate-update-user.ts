import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { UpdateUserRequest } from '@synteraiq/compliance-iq';
import { toast } from 'sonner';

/**
 * Hook to update a user via the API
 * @returns Mutation object for updating a user
 */
export function useMutateUpdateUser() {
    const client = getComplianceIQClient();
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['compliance', 'users', 'update'],
        mutationFn: ({ userId, data }: { userId: string; data: UpdateUserRequest }) =>
            client.users.update(userId, data),
        onSuccess: (response, variables) => {
            // Invalidate user queries to refetch updated data
            queryClient.invalidateQueries({ queryKey: ['user', variables.userId] });
            queryClient.invalidateQueries({ queryKey: ['users'] });

            // Show success message
            toast.success('User updated successfully', {
                description: `${response.data.full_name}'s information has been updated.`
            });
        },
        onError: (error) => {
            console.error('Failed to update user:', error);
            toast.error('Failed to update user', {
                description: 'Please try again or contact support if the issue persists.'
            });
        }
    });
}