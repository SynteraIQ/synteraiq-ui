import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { buildQueryParams } from '@/src/features/platform/common/utils/pagination-utils';
import { User } from '@synteraiq/compliance-iq';

/**
 * Query parameters for fetching users
 */
export interface FetchUsersParams {
    page?: number;
    page_size?: number;
    search?: string;
    role?: string;
    status?: string;
    workspace_id?: string;
}

/**
 * Use standardized response type
 */
type UsersResponse = PaginatedListResponse<User>;

/**
 * Hook to fetch users list from the API using standardized pattern
 * @param params - Query parameters for filtering and pagination
 * @returns Query result with users data in standardized format
 */
export function useFetchUsers(params?: FetchUsersParams) {
    const {
        page = 1,
        page_size = 15,
        search,
        role,
        status,
        workspace_id
    } = params || {};

    return useQuery<UsersResponse>({
        queryKey: ['users', page, page_size, search, role, status, workspace_id],
        placeholderData: (previousData) => previousData,
        queryFn: async (): Promise<UsersResponse> => {
            // Use common utility to build query params
            const queryParams = buildQueryParams({
                page,
                page_size,
                search,
                role,
                status,
                workspace_id,
                sort_by: 'created_at',
                sort_order: 'desc'
            });

            const url = `/core/users?${queryParams.toString()}`;
            const response = await fetchClient(url);

            if (!response.ok) {
                throw new Error('Failed to fetch users');
            }

            const result = await response.json();

            // Use standardized parser
            return parseListResponse<User>(result, page, page_size);
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}