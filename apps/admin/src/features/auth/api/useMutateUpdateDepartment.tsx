import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';
import { getErrorMessage } from '@synteraiq/design-system';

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
            const client = getComplianceIQClient();
            return client.departments.update(departmentId, data);
        },
        onSuccess: () => {
            // Invalidate departments query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['departments'] });
        }
    });
};