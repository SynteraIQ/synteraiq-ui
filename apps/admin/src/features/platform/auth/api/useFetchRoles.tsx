import { Role } from '@synteraiq/compliance-iq';
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { buildQueryParams } from '@/src/features/platform/common/utils/pagination-utils';

/**
 * Query parameters for fetching roles
 */
export interface FetchRolesParams {
  page?: number;
  page_size?: number;
  search?: string;
  workspace_id?: string;
  include_parent_roles?: boolean;
}

/**
 * Use standardized response type
 */
type RolesResponse = PaginatedListResponse<Role>;

/**
 * Hook to fetch roles list from the API using standardized pattern
 * @param params - Query parameters for filtering and pagination
 * @returns Query result with roles data in standardized format
 */
export const useFetchRoles = (params?: FetchRolesParams) => {
  const {
    page = 1,
    page_size = 15,
    search,
    workspace_id,
    include_parent_roles
  } = params || {};

  return useQuery<RolesResponse, Error>({
    queryKey: ['roles', page, page_size, search, workspace_id, include_parent_roles],
    queryFn: async (): Promise<RolesResponse> => {
      // Use common utility to build query params
      const queryParams = buildQueryParams({
        page,
        page_size,
        search,
        workspace_id,
        include_parent_roles,
        sort_by: 'created_at',
        sort_order: 'desc'
      });

      const url = `/core/roles?${queryParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch roles');
      }

      const result = await response.json();

      // Use standardized parser
      return parseListResponse<Role>(result, page, page_size);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};