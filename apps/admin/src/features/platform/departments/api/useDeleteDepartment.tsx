import { DeleteDepartmentResponse } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';

export const useDeleteDepartment = () => {
    const queryClient = useQueryClient();

    return useMutation<DeleteDepartmentResponse, Error, string>({
        mutationFn: async (departmentId: string) => {
            const response = await fetchClient(`/core/departments/${departmentId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete department');
            }

            const result = await response.json();
            return parseItemResponse<DeleteDepartmentResponse>(result);
        },
        onSuccess: (data) => {
            // Invalidate and refetch departments list
            queryClient.invalidateQueries({ queryKey: ['departments'] });

            // Show success toast
            toast.success(data.message || 'Department deleted successfully');
        },
        onError: (error: any) => {
            // Show error toast with specific message
            const errorMessage = error?.response?.data?.detail?.message ||
                                error?.message ||
                                'Failed to delete department';
            toast.error(errorMessage);
        }
    });
};