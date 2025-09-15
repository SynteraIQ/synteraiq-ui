import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';

/**
 * Hook to fetch users list from the API
 * @param params - Query parameters for filtering and pagination
 * @returns Query result with users data
 */
export function useFetchWorkspaces() {
    const client = getComplianceIQClient();

    return useQuery({
        queryKey: ['workspaces'],
        queryFn: () => client.workspaces.getWorkspaces(),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}