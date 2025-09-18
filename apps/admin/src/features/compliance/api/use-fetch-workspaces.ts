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

    return useQuery({
        queryKey: ['workspaces', params],
        queryFn: () => client.workspaces.getWorkspaces(params),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}