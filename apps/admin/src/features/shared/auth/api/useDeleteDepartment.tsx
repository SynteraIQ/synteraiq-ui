import { DeleteDepartmentResponse } from '@synteraiq/compliance-iq';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';
import { toast } from 'sonner';

export const useDeleteDepartment = () => {
    const queryClient = useQueryClient();

    return useMutation<DeleteDepartmentResponse, Error, string>({
        mutationFn: (departmentId: string) =>
            getComplianceIQClient().departments.delete(departmentId),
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