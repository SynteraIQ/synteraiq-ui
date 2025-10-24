import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface UserRole {
    id: string;
    user_id: string;
    role_id: string;
    scope: string;
    account_id?: string;
    workspace_id?: string;
    assigned_at: string;
    assigned_by?: string;
}

interface UserRolesResponse {
    items: UserRole[];
    total: number;
}

export const useFetchUserRoles = (userId: string, enabled: boolean = true) => {
    return useQuery<UserRolesResponse>({
        queryKey: ['user-roles', userId],
        queryFn: async () => {
            const response = await fetchClient(`/core/user-roles/users/${userId}/roles`);
            if (!response.ok) {
                throw new Error('Failed to fetch user roles');
            }
            const data = await response.json();
            return data.data || { items: [], total: 0 };
        },
        enabled: enabled && !!userId,
    });
};

