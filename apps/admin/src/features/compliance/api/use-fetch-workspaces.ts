import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';

interface WorkspaceParams {
    page?: number;
    page_size?: number;
    search?: string;
}

/**
 * Hook to fetch workspaces list from the API
 * @param params - Query parameters for filtering and pagination
 * @returns Query result with workspaces data
 */
export function useFetchWorkspaces(params?: WorkspaceParams) {
    const client = getComplianceIQClient();

    // Set default page_size to 15 if not provided
    const queryParams = {
        page_size: 15,
        ...params
    };

    return useQuery({
        queryKey: ['workspaces', queryParams],
        queryFn: () => client.workspaces.getWorkspaces(queryParams),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}