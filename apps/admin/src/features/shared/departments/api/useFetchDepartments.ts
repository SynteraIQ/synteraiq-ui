import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/shared/utils/api-response-parser';
import type { Department } from '@synteraiq/compliance-iq';

// Use standardized response type
type FetchDepartmentsResponse = PaginatedListResponse<Department>;

export const useFetchDepartments = (params?: { page?: number; page_size?: number }) => {
    const page = params?.page || 1;
    const page_size = params?.page_size || 100;

    return useQuery<FetchDepartmentsResponse>({
        queryKey: ['departments', { page, page_size }],
        queryFn: async () => {
            const response = await fetchClient(`/core/departments?page=${page}&page_size=${page_size}`);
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

