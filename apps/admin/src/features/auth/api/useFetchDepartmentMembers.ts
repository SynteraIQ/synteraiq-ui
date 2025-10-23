import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/utils/api-client';

interface DepartmentMembership {
    department_id: string;
    user_id: string;
    role: string;
    status: string;
    joined_at: string;
    created_at: string;
    updated_at: string;
    created_by?: string;
    updated_by?: string;
    attributes: Record<string, any>;
}

interface DepartmentMembersResponse {
    items: DepartmentMembership[];
    total: number;
    count: number;
}

export const useFetchDepartmentMembers = (departmentId: string, enabled: boolean = true) => {
    return useQuery<DepartmentMembersResponse>({
        queryKey: ['department-members', departmentId],
        queryFn: async () => {
            const response = await apiClient.get(
                `/core/department-memberships/departments/${departmentId}/members`
            );
            return response.data;
        },
        enabled: enabled && !!departmentId,
    });
};

