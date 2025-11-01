import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DeleteRoleResponse } from '@synteraiq/compliance-iq';
import { fetchClient } from '@/src/shared/utils/api-client';
import { parseItemResponse } from '@/src/shared/utils/api-response-parser';

export const useMutateDeleteRole = () => {
    const queryClient = useQueryClient();

    return useMutation<DeleteRoleResponse, Error, string>({
        mutationFn: async (roleId: string) => {
            const response = await fetchClient(`/core/roles/${roleId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete role');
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