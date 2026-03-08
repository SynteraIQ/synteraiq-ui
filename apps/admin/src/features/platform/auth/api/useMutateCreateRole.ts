import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { toast } from 'sonner';
import type { RoleFormData } from '@synteraiq/compliance-iq/src/ui/roles/RoleForm';

interface CreateRoleResponse {
    id: string;
    name: string;
    display_name?: string;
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

            const result = await response.json();
            return parseItemResponse<CreateRoleResponse>(result);
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['roles'] });
            const name = data?.display_name ?? data?.name ?? 'Role';
            toast.success(`Role "${name}" created successfully`);
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to create role');
            console.error('Error creating role:', error);
        }
    });
}