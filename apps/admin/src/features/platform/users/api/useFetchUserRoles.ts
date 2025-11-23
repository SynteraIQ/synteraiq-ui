import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface UserRole {
    assignment_id: string;  // Maps to 'id' in dialog
    role_id: string;
    role_name: string;
    role_slug: string;
    description?: string;
    scope_type: string;
    account_id?: string;
    assigned_at?: string;
    expires_at?: string;
    is_system_role?: boolean;
}

interface UserRolesResponse {
    items: UserRole[];
    total: number;
}

export const useFetchUserRoles = (userId: string, enabled: boolean = true) => {
    return useQuery<UserRolesResponse>({
        queryKey: ['user-roles', userId],
        queryFn: async () => {
            const response = await fetchClient(`/core/user-roles/user/${userId}`);
            if (!response.ok) {
                throw new Error('Failed to fetch user roles');
            }
            const result = await response.json();
            // API router returns result.data directly (not wrapped)
            // Service returns: { roles: [...], total: ... }
            // So result = { roles: [...], total: ... }
            return {
                items: result.roles || [],
                total: result.total || 0
            };
        },
        enabled: enabled && !!userId,
    });
};

