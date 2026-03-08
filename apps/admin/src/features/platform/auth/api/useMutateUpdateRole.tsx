import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { UpdateRoleResponse } from '@synteraiq/compliance-iq';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

interface UpdateRoleData {
    name: string;
    description: string;
    permissions: string[];
    is_system_role: boolean;
    is_active: boolean;
}

export const useMutateUpdateRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ roleId, data }: { roleId: string; data: UpdateRoleData }) => {
            const response = await fetchClient(`/core/roles/${roleId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to update role');
            }

            const result = await response.json();
            return parseItemResponse<UpdateRoleResponse>(result);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['roles'] });
            toast.success('Role updated successfully');
        },
    });
};