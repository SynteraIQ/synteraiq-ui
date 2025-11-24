/**
 * useFetchBusinessRoles Hook
 *
 * Fetches list of business roles with pagination support
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseListResponse, type PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { buildQueryParams } from '@/src/features/platform/common/utils/pagination-utils';
import type { BusinessRole } from '../model/types';

export interface FetchBusinessRolesParams {
  page?: number;
  page_size?: number;
  search?: string;
  scope?: string;
  playbook_id?: string;
}

interface UseFetchBusinessRolesOptions extends FetchBusinessRolesParams {
  enabled?: boolean;
}

export type BusinessRolesResponse = PaginatedListResponse<BusinessRole>;

export const useFetchBusinessRoles = (options: UseFetchBusinessRolesOptions = {}) => {
  const {
    enabled = true,
    page = 1,
    page_size = 20,
    search,
    scope,
    playbook_id
  } = options;

  return useQuery<BusinessRolesResponse>({
    queryKey: ['business-roles', page, page_size, search, scope, playbook_id],
    queryFn: async (): Promise<BusinessRolesResponse> => {
      const queryParams = buildQueryParams({
        page,
        page_size,
        search,
        scope,
        playbook_id
      });

      const response = await fetchClient(`/core/business-roles?${queryParams.toString()}`);

      if (!response.ok) {
        throw new Error('Failed to fetch business roles');
      }

      const result = await response.json();
      return parseListResponse<BusinessRole>(result, page, page_size);
    },
    enabled,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};
