import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CreateDepartmentResponse } from '@synteraiq/compliance-iq';
import { toast } from 'sonner';
import { getErrorMessage } from '@synteraiq/design-system';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

interface CreateDepartmentData {
    name: string;
    code: string;
    description: string;
    parent_id: string | null;
    manager_id: string | null;
}

export const useMutateCreateDepartment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateDepartmentData) => {
            const response = await fetchClient('/core/departments', {
                method: 'POST',
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error('Failed to create department');
            }

            const result = await response.json();
            return parseItemResponse<CreateDepartmentResponse>(result);
        },
        onSuccess: () => {
            // Invalidate departments query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['departments'] });
        }

    });
};