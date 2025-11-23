import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import type { RoleFormData } from '@synteraiq/compliance-iq/src/ui/roles/RoleForm';

interface CreateRoleResponse {
    id: string;
    name: string;
    display_name: string;
    description?: string;
    created_at: string;
}

export function useMutateCreateRole() {
    const queryClient = useQueryClient();

    return useMutation<CreateRoleResponse, Error, RoleFormData>({
        mutationFn: async (data) => {
            const response = await fetchClient('/core/roles', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.message || 'Failed to create role');
            }

            return response.json();
        },
        onSuccess: (data) => {
            // Invalidate roles query to refresh the list
            queryClient.invalidateQueries({ queryKey: ['roles'] });
            toast.success(`Role "${data.display_name}" created successfully`);
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to create role');
            console.error('Error creating role:', error);
        }
    });
}