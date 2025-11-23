import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { buildQueryParams } from '@/src/features/platform/common/utils/pagination-utils';
import type { Department } from '@synteraiq/compliance-iq';

export interface FetchDepartmentsParams {
    page?: number;
    page_size?: number;
    search?: string;
}

// Use standardized response type
type FetchDepartmentsResponse = PaginatedListResponse<Department>;

export const useFetchDepartments = (params?: FetchDepartmentsParams) => {
    const {
        page = 1,
        page_size = 10,
        search
    } = params || {};

    return useQuery<FetchDepartmentsResponse>({
        queryKey: ['departments', page, page_size, search],
        queryFn: async () => {
            const queryParams = buildQueryParams({
                page,
                page_size,
                search
            });

            const response = await fetchClient(`/core/departments?${queryParams.toString()}`);
            if (!response.ok) {
                throw new Error('Failed to fetch departments');
            }

            const result = await response.json();

            // Use standardized parser
            return parseListResponse<Department>(result, page, page_size);
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};
