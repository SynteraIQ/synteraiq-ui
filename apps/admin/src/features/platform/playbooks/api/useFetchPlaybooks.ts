import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { buildQueryParams } from '@/src/features/platform/common/utils/pagination-utils';
import type { Playbook } from '@synteraiq/compliance-iq';

/**
 * Query parameters for fetching playbooks
 */
export interface FetchPlaybooksParams {
    page?: number;
    page_size?: number;
    workspace_id?: string;
    department_id?: string;
    domain?: string;
    status?: string;
    is_custom?: boolean;
}

/**
 * Use standardized response type
 */
type PlaybooksResponse = PaginatedListResponse<Playbook>;

/**
 * Hook to fetch playbooks list from the API using standardized pattern
 * @param params - Query parameters for filtering and pagination
 * @returns Query result with playbooks data in standardized format
 */
export function useFetchPlaybooks(params?: FetchPlaybooksParams) {
    const {
        page = 1,
        page_size = 20,
        workspace_id,
        department_id,
        domain,
        status,
        is_custom
    } = params || {};

    return useQuery<PlaybooksResponse>({
        queryKey: ['playbooks', page, page_size, workspace_id, department_id, domain, status, is_custom],
        queryFn: async (): Promise<PlaybooksResponse> => {
            // Use common utility to build query params
            const queryParams = buildQueryParams({
                page,
                page_size,
                workspace_id,
                department_id,
                domain,
                status,
                is_custom,
                sort_by: 'created_at',
                sort_order: 'desc'
            });

            const url = `/core/playbooks?${queryParams.toString()}`;
            const response = await fetchClient(url);

            if (!response.ok) {
                throw new Error('Failed to fetch playbooks');
            }

            const result = await response.json();

            // Use standardized parser
            return parseListResponse<Playbook>(result, page, page_size);
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}
