import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

/**
 * Admin set user password: POST /core/users/{userId}/password
 * Requires user.password permission.
 */
export function useMutateAdminSetUserPassword() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['users', 'password', 'admin'],
        mutationFn: async ({ userId, new_password }: { userId: string; new_password: string }) => {
            const response = await fetchClient(`/core/users/${userId}/password`, {
                method: 'POST',
                body: JSON.stringify({ new_password }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                const message = data?.detail?.message ?? data?.detail ?? 'Failed to set password';
                throw new Error(typeof message === 'string' ? message : 'Failed to set password');
            }

            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['user', variables.userId] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
        onError: (error: Error) => {
            console.error('Failed to set user password:', error);
            toast.error(error.message || 'Failed to set password');
        },
    });
}

/**
 * Change own password: POST /core/users/me/password
 * Requires current_password and new_password.
 */
export function useMutateChangeOwnPassword() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['users', 'password', 'me'],
        mutationFn: async ({
            current_password,
            new_password,
        }: {
            current_password: string;
            new_password: string;
        }) => {
            const response = await fetchClient('/core/users/me/password', {
                method: 'POST',
                body: JSON.stringify({ current_password, new_password }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                const message = data?.detail?.message ?? data?.detail ?? 'Failed to change password';
                throw new Error(typeof message === 'string' ? message : 'Failed to change password');
            }

            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user'] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
        onError: (error: Error) => {
            console.error('Failed to change password:', error);
            toast.error(error.message || 'Failed to change password');
        },
    });
}
