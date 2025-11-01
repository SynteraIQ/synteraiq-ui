import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { Department } from '@synteraiq/compliance-iq';

interface FetchDepartmentsResponse {
    success: boolean;
    data: {
        items: Department[];
        total: number;
        page: number;
        page_size: number;
        has_more: boolean;
    };
}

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
            return await response.json();
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
};

