import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { AopUploadHistory } from '@/src/features/capex/aop/model/types';
import { PaginatedResponse } from '@/src/shared/utils/pagination-utils';

interface FetchAOPUploadHistoryParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
  page?: number;
  page_size?: number;
  search?: string;
}

// Use common PaginatedResponse type
type FetchAOPUploadHistoryResponse = PaginatedResponse<AopUploadHistory>;

export const useFetchAOPUploadHistory = (params: FetchAOPUploadHistoryParams) => {
  const { playbookSlug, workspaceSlug, page = 1, page_size = 5, search } = params;

  return useQuery<FetchAOPUploadHistoryResponse>({
    queryKey: ['aop-upload-history', playbookSlug, workspaceSlug, page, page_size, search],
    queryFn: async () => {
      // Build path-based URL: /playbooks/{playbook_slug}/aop/uploads/search
      const searchParams = new URLSearchParams();
      searchParams.set('page', page.toString());
      searchParams.set('page_size', page_size.toString());
      searchParams.set('sort_by', 'uploaded_at');
      searchParams.set('sort_order', 'desc');

      // Add workspace_slug as query parameter if provided
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      // Add search parameter if provided
      if (search) {
        searchParams.set('search', search);
      }

      const url = `/playbooks/${playbookSlug}/aop/uploads/search?${searchParams.toString()}`;
      const response = await fetchClient(url, {
        timeout: 20000, // 20 second timeout for AOP upload history
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch AOP upload history: ${response.status}`);
      }

      const result = await response.json();

      // Handle the backend response structure
      // Backend returns: { success: true, data: { items: [...], total, page, page_size, total_pages }, message, timestamp }

      // Check if backend returns error or empty response
      if (!result || !result.data) {
        return {
          items: [],
          total: 0,
          page: 1,
          page_size,
          total_pages: 1,
        };
      }

      // Extract data from the new response structure
      const responseData = result.data;

      return {
        items: responseData.items || [],
        total: responseData.total || 0,
        page: responseData.page || page,
        page_size: responseData.page_size || page_size,
        total_pages: responseData.total_pages || 1,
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
    refetchOnMount: true, // Always refetch on mount
  });
};

