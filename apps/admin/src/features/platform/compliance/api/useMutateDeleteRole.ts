import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DeleteRoleResponse } from '@synteraiq/compliance-iq';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

export const useMutateDeleteRole = () => {
    const queryClient = useQueryClient();

    return useMutation<DeleteRoleResponse, Error, string>({
        mutationFn: async (roleId: string) => {
            const response = await fetchClient(`/core/roles/${roleId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData?.detail?.message || errorData?.message || 'Failed to delete role';
                throw new Error(errorMessage);
            }

            const result = await response.json();
            return parseItemResponse<DeleteRoleResponse>(result);
        },
        onSuccess: () => {
            // Invalidate roles query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['compliance', 'roles'] });
        },
    });
};