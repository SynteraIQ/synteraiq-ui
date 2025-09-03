import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopUploadHistory } from '@/src/features/aop/model/types';
import { PaginatedResponse, createPaginatedResponse } from '@/src/utils/pagination-utils';

interface FetchAOPUploadHistoryParams {
  page?: number;
  page_size?: number;
}

// Use common PaginatedResponse type
type FetchAOPUploadHistoryResponse = PaginatedResponse<AopUploadHistory>;

export const useFetchAOPUploadHistory = (params?: FetchAOPUploadHistoryParams) => {
  const { page = 1, page_size = 25 } = params || {};
  
  return useQuery<FetchAOPUploadHistoryResponse>({
    queryKey: ['aop-upload-history', page, page_size],
    queryFn: async () => {
      // Always use search endpoint - it works with empty query for listing all
      const searchParams = new URLSearchParams();
      searchParams.set('page', page.toString());
      searchParams.set('page_size', page_size.toString());
      searchParams.set('sort_by', 'uploaded_at');
      searchParams.set('sort_order', 'desc');
      
      const response = await fetchClient(`/finance/capex/aop/uploads/search?${searchParams.toString()}`, {
        timeout: 20000, // 20 second timeout for AOP upload history
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch AOP upload history: ${response.status}`);
      }

      const data = await response.json();

      // Handle search endpoint response { success: true, data: [...], meta: {...} }
      if (data.success && data.data) {
        const items = Array.isArray(data.data) ? data.data : [];
        // Search endpoint provides pagination metadata
        if (data.meta?.pagination) {
          return {
            items,
            total: data.meta.pagination.total_count || items.length,
            page: data.meta.pagination.page || page,
            page_size: data.meta.pagination.page_size || page_size,
            total_pages: data.meta.pagination.total_pages || Math.ceil(items.length / page_size),
          };
        }
        return createPaginatedResponse(items, { page, page_size });
      }
      
      // Handle legacy format { success: true, history: [...] }
      if (data.success && data.history) {
        return createPaginatedResponse(data.history, { page, page_size });
      }

      // Direct array response
      if (Array.isArray(data)) {
        return createPaginatedResponse(data, { page, page_size });
      }

      return createPaginatedResponse([], { page, page_size });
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

