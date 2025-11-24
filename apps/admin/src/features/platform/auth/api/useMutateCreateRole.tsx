import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CreateRoleResponse } from '@synteraiq/compliance-iq';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

interface CreateRoleData {
    name: string;
    description: string;
    permissions: string[];
    is_system_role: boolean;
    is_active: boolean;
}

export const useMutateCreateRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateRoleData) => {
            const response = await fetchClient('/core/roles', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to create role');
            }

            const result = await response.json();
            return parseItemResponse<CreateRoleResponse>(result);
        },
        onSuccess: () => {
            // Invalidate roles query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['roles'] });
        },
    });
};