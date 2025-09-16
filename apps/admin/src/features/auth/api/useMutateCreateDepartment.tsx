import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';
import { toast } from 'sonner';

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
            const client = getComplianceIQClient();
            return client.departments.create(data);
        },
        onSuccess: () => {
            // Invalidate departments query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['departments'] });
        },
        onError: (error: any) => {
            console.error('Failed to create department:', error);
            const errorMessage = error?.response?.data?.message || 'Failed to create department';
            toast.error(errorMessage);
        }
    });
};