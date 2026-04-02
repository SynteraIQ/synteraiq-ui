import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface MemberUser {
    id: string;
    email?: string;
    full_name?: string;
}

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
    user?: MemberUser;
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
            const response = await fetchClient(
                `/core/department-memberships/departments/${departmentId}/members?include_user_details=true`
            );
            if (!response.ok) {
                throw new Error('Failed to fetch department members');
            }
            return response.json();
        },
        enabled: enabled && !!departmentId,
    });
};

