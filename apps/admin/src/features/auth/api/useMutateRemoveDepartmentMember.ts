import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

interface RemoveMemberRequest {
    departmentId: string;
    userId: string;
}

export const useMutateRemoveDepartmentMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ departmentId, userId }: RemoveMemberRequest) => {
            await apiClient.delete(
                `/core/department-memberships/departments/${departmentId}/members/${userId}`
            );
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['department-members', variables.departmentId] });
            toast.success('User removed from department successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to remove user from department');
        },
    });
};

