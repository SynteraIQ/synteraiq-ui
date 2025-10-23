import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

interface UpdateRoleRequest {
    departmentId: string;
    userId: string;
    role: string;
}

export const useMutateUpdateDepartmentMemberRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ departmentId, userId, role }: UpdateRoleRequest) => {
            const response = await apiClient.put(
                `/core/department-memberships/departments/${departmentId}/members/${userId}`,
                { role }
            );
            return response.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['department-members', variables.departmentId] });
            toast.success('User role updated successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to update user role');
        },
    });
};

