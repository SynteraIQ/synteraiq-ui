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

    // Set default page_size to 15 if not provided
    const queryParams = {
        page_size: 15,
        ...params
    };

    return useQuery({
        queryKey: ['users', queryParams],
        queryFn: () => client.users.list(queryParams),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}