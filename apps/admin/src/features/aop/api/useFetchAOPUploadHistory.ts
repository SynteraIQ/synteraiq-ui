import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopUploadHistory } from '@/src/features/aop/model/types';

export const useFetchAOPUploadHistory = () => {
  return useQuery<AopUploadHistory[]>({
    queryKey: ['aop-upload-history'],
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/aop/upload-history', {
        timeout: 20000, // 20 second timeout for AOP upload history
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch AOP upload history: ${response.status}`);
      }

      const data = await response.json();

      // Handle the response structure from the API
      if (data.success && data.history) {
        return data.history;
      }

      // Fallback for direct array response
      if (Array.isArray(data)) {
        return data;
      }

      return [];
    },
    retry: (failureCount, error) => {
      // Don't retry on timeout or client errors (4xx)
      if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('4')) {
          console.warn('Not retrying AOP upload history fetch due to timeout or client error:', error.message);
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

