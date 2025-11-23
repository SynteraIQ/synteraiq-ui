import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { User } from '@synteraiq/compliance-iq';

interface RoleUsersResponse {
    users: User[];
    total: number;
    page: number;
    page_size: number;
}

export const useFetchRoleUsers = (roleId: string, enabled: boolean = true) => {
    return useQuery({
        queryKey: ['role-users', roleId],
        queryFn: async (): Promise<RoleUsersResponse> => {
            const response = await fetchClient(
                `/core/user-roles/role/${roleId}/users?page=1&page_size=100`
            );

            if (!response.ok) {
                throw new Error('Failed to fetch role users');
            }

            const data = await response.json();
            return data;
        },
        enabled: enabled && !!roleId,
    });
};
