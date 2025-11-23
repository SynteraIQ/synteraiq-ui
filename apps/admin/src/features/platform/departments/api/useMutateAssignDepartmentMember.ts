import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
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
            const response = await fetchClient(
                `/core/department-memberships/departments/${departmentId}/members`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        user_id: userId,
                        department_id: departmentId,
                        role,
                        status,
                    }),
                }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to assign user' }));
                throw new Error(error.detail);
            }
            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['department-members', variables.departmentId] });
            queryClient.invalidateQueries({ queryKey: ['departments'] }); // Update member count
            toast.success('User assigned to department successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to assign user to department');
        },
    });
};

