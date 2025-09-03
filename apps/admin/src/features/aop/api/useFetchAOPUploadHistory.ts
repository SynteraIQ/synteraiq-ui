import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopUploadHistory } from '@/src/features/aop/model/types';
import { PaginatedResponse } from '@/src/utils/pagination-utils';

interface FetchAOPUploadHistoryParams {
  page?: number;
  page_size?: number;
  search?: string;
}

// Use common PaginatedResponse type
type FetchAOPUploadHistoryResponse = PaginatedResponse<AopUploadHistory>;

export const useFetchAOPUploadHistory = (params?: FetchAOPUploadHistoryParams) => {
  const { page = 1, page_size = 5, search } = params || {};
  
  return useQuery<FetchAOPUploadHistoryResponse>({
    queryKey: ['aop-upload-history', page, page_size, search],
    queryFn: async () => {
      // Always use search endpoint - it works with empty query for listing all
      const searchParams = new URLSearchParams();
      searchParams.set('page', page.toString());
      searchParams.set('page_size', page_size.toString());
      searchParams.set('sort_by', 'uploaded_at');
      searchParams.set('sort_order', 'desc');
      
      // Add search parameter if provided
      if (search) {
        searchParams.set('search', search);
      }
      
      const response = await fetchClient(`/finance/capex/aop/uploads/search?${searchParams.toString()}`, {
        timeout: 20000, // 20 second timeout for AOP upload history
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch AOP upload history: ${response.status}`);
      }

      const result = await response.json();

      // TODO: Backend should provide consistent response format to eliminate this transformation
      // Backend should return data ready for frontend consumption without client-side mapping
      return {
        items: result.data || [],
        total: result.meta?.pagination?.totalCount || 0,
        page: result.meta?.pagination?.page || 1,
        page_size: result.meta?.pagination?.pageSize || 5,
        total_pages: result.meta?.pagination?.totalPages || 1,
      };
    },
    retry: (failureCount, error) => {
      // Don't retry on timeout or client errors (4xx)
      if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('4')) {
          return false;
        }
      }
      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000), // Exponential backoff with max 10s
    staleTime: 30 * 1000, // Consider data stale after 30 seconds
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnReconnect: true, // Refetch when network reconnects
    refetchInterval: false, // Disable automatic polling
  });
};

