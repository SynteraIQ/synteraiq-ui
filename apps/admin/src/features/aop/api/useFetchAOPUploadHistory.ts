import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopUploadHistory } from '@/src/features/aop/model/types';
import { PaginatedResponse } from '@/src/utils/pagination-utils';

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

      // Handle the backend response structure with meta.pagination
      // Backend returns: { data: [...], meta: { pagination: { page, page_size, total, total_pages } } }
      
      // Check if backend returns error or empty response
      if (!result) {
        return {
          items: [],
          total: 0,
          page: 1,
          page_size,
          total_pages: 1,
        };
      }

      // Handle both success response and direct data response
      const data = result.data || [];
      const pagination = result.meta?.pagination;
      
      return {
        items: data,
        total: pagination?.total || data.length,
        page: pagination?.page || page,
        page_size: pagination?.page_size || page_size,
        total_pages: pagination?.total_pages || Math.ceil((pagination?.total || data.length) / page_size),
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

