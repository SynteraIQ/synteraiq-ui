import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UpdateDepartmentResponse } from '@synteraiq/compliance-iq';
import { getErrorMessage } from '@synteraiq/design-system';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

interface UpdateDepartmentData {
    name: string;
    code: string;
    description: string;
    parent_id: string | null;
    workspace_id?: string | null;
    manager_id: string | null;
}

export const useMutateUpdateDepartment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ departmentId, data }: { departmentId: string; data: UpdateDepartmentData }) => {
            const response = await fetchClient(`/core/departments/${departmentId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to update department');
            }

            const result = await response.json();
            return parseItemResponse<UpdateDepartmentResponse>(result);
        },
        onSuccess: () => {
            // Invalidate departments query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['departments'] });
        }
    });
};