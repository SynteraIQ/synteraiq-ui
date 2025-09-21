import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/src/providers/AuthContext';
import { ComplianceIQClient } from '@synteraiq/compliance-iq';
import { toast } from 'sonner';

export interface CreateUserData {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    roles: string[];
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
            const client = new ComplianceIQClient({
                accessToken: getAccessToken()
            });

            // For now, use the invite endpoint
            // TODO: Replace with direct user creation endpoint when available
            const response = await client.users.invite({
                email: data.email,
                first_name: data.first_name,
                last_name: data.last_name,
                role: data.roles[0], // Take first role for now (API doesn't support multiple yet)
                workspace_ids: data.workspace_ids || [],
                department_id: data.metadata?.department_ids?.[0] || '' // Take first department for now
            });
            return response;
        },
        onSuccess: () => {
            // Invalidate users query to refresh the list
            queryClient.invalidateQueries({ queryKey: ['users'] });
            toast.success('User created successfully');
        },
        onError: (error: any) => {
            const errorMessage = error?.response?.data?.message ||
                                error?.message ||
                                'Failed to create user';
            toast.error(errorMessage);
            console.error('Error creating user:', error);
        }
    });
}