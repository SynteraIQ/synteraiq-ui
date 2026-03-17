import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

export interface CreateUserData {
    /** Email address OR employee/user ID.
     *  If an employee ID (no '@') is provided, the backend resolves the real email
     *  via the corporate directory (LDAP). LDAP must be enabled for IDs to work. */
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    role_ids: string[];
    workspace_ids?: string[];
    metadata?: {
        department_ids?: string[];
        phone?: string;
        job_title?: string;
    };
}

/**
 * Hook to create a new user directly (without invitation)
 */
export function useMutateCreateUser() {
    const { getAccessToken } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateUserData) => {
            // Use the direct user creation endpoint
            const response = await fetchClient('/core/users', {
                method: 'POST',
                body: JSON.stringify({
                    email: data.email,
                    password: data.password,
                    first_name: data.first_name,
                    last_name: data.last_name,
                    role_ids: data.role_ids,  // Changed to role_ids (UUIDs)
                    workspace_ids: data.workspace_ids || [],
                    department_ids: data.metadata?.department_ids || [],
                    metadata: data.metadata || {}
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                const detail = errorData?.detail;
                const message =
                    (typeof detail === 'object' && detail?.message)
                        ? String(detail.message)
                        : typeof detail === 'string'
                            ? detail
                            : errorData?.message
                                ? String(errorData.message)
                                : 'Failed to create user';
                throw new Error(message);
            }

            return response.json();
        },
        onSuccess: () => {
            // Invalidate users query to refresh the list
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success('User created successfully');
        },
        onError: (error: any) => {
            const errorMessage = error?.message || 'Failed to create user';
            toast.error(errorMessage);
            console.error('Error creating user:', error);
        }
    });
}