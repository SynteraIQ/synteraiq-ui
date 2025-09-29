import { useQuery } from '@tanstack/react-query';
import { FAQListRequest, FAQListResponse } from '../model/types';
import { fetchAllFAQs } from './knowledge-api';

/**
 * Hook for fetching all FAQs from the knowledge base with optional filtering
 * @param filters - Optional filter parameters for tags and topics
 * @param options - Query options for React Query
 * @returns Query result with FAQs array
 */
export const useFetchAllFAQs = (
  filters?: FAQListRequest,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) => {
  return useQuery<FAQListResponse, Error>({
    queryKey: ['knowledge', 'faqs', 'all', filters?.filter_tags, filters?.filter_topics],
    queryFn: async () => {
      return await fetchAllFAQs(filters);
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes by default
  });
};