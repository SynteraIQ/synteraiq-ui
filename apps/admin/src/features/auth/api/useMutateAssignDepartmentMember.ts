import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';
import { toast } from 'sonner';

interface AssignMemberRequest {
    departmentId: string;
    userId: string;
    role: string;
    status?: string;
}

export const useMutateAssignDepartmentMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ departmentId, userId, role, status = 'active' }: AssignMemberRequest) => {
            const response = await apiClient.post(
                `/core/department-memberships/departments/${departmentId}/members`,
                {
                    user_id: userId,
                    department_id: departmentId,
                    role,
                    status,
                }
            );
            return response.data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['department-members', variables.departmentId] });
            toast.success('User assigned to department successfully');
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.detail || 'Failed to assign user to department');
        },
    });
};

