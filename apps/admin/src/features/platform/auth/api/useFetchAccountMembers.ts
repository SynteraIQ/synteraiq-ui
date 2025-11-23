import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface AccountMembership {
    id: string;
    account_id: string;
    user_id: string;
    role_hint: string;
    status: string;
    username?: string;
    display_name_override?: string;
    created_at: string;
    updated_at: string;
    created_by?: string;
    updated_by?: string;
    attributes: Record<string, any>;
}

interface AccountMembersResponse {
    items: AccountMembership[];
    total: number;
    count: number;
}

export const useFetchAccountMembers = (accountId: string, enabled: boolean = true) => {
    return useQuery<AccountMembersResponse>({
        queryKey: ['account-members', accountId],
        queryFn: async () => {
            const response = await fetchClient(
                `/core/account-memberships/accounts/${accountId}/members`
            );
            if (!response.ok) {
                throw new Error('Failed to fetch account members');
            }
            return response.json();
        },
        enabled: enabled && !!accountId,
    });
};
