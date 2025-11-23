import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface RemoveMemberRequest {
    departmentId: string;
    userId: string;
}

export const useMutateRemoveDepartmentMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ departmentId, userId }: RemoveMemberRequest) => {
            const response = await fetchClient(
                `/core/department-memberships/departments/${departmentId}/members/${userId}`,
                { method: 'DELETE' }
            );
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'Failed to remove user' }));
                throw new Error(error.detail);
            }
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['department-members', variables.departmentId] });
            queryClient.invalidateQueries({ queryKey: ['departments'] }); // Update member count
            toast.success('User removed from department successfully');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to remove user from department');
        },
    });
};

