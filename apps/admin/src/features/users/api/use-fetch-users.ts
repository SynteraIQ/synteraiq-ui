import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import { UserQueryParams } from '@synteraiq/compliance-iq';

/**
 * Hook to fetch users list from the API
 * @param params - Query parameters for filtering and pagination
 * @returns Query result with users data
 */
export function useFetchUsers(params?: UserQueryParams) {
    const client = getComplianceIQClient();

    return useQuery({
        queryKey: ['users', params],
        queryFn: () => client.users.list(params),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}