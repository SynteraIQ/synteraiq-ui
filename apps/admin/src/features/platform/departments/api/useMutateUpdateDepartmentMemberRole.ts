import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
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
            const response = await fetchClient(
                `/core/department-memberships/departments/${departmentId}/members/${userId}`,
                {
                    method: 'PUT',
                    body: JSON.stringify({ role }),
                }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to update role' }));
                throw new Error(error.detail);
            }
            return response.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['department-members', variables.departmentId] });
            toast.success('User role updated successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update user role');
        },
    });
};

