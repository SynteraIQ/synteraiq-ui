import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';
import type { PlaybookQueryParams, GetPlaybooksResponse } from '@synteraiq/compliance-iq';

/**
 * Hook to fetch playbooks list from the API
 * @param params - Query parameters for filtering
 * @returns Query result with playbooks data
 */
export function useFetchPlaybooks(params?: PlaybookQueryParams) {
    const client = getComplianceIQClient();

    return useQuery<GetPlaybooksResponse>({
        queryKey: ['playbooks', params],
        queryFn: () => client.playbooks.list(params),
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}
