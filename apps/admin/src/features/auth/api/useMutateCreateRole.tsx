import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from './compliance-iq-client';
import { toast } from 'sonner';

interface CreateRoleData {
    name: string;
    description: string;
    permissions: string[];
    is_system_role: boolean;
    is_active: boolean;
}

export const useMutateCreateRole = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateRoleData) => {
            const client = getComplianceIQClient();
            return client.roles.create(data);
        },
        onSuccess: () => {
            // Invalidate roles query to refetch the list
            queryClient.invalidateQueries({ queryKey: ['roles'] });
        },
        onError: (error: any) => {
            console.error('Failed to create role:', error);
            const errorMessage = error?.response?.data?.message || 'Failed to create role';
            toast.error(errorMessage);
        }
    });
};