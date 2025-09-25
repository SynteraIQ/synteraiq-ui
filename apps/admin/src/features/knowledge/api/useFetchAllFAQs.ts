import { useQuery } from '@tanstack/react-query';
import { KnowledgeDocument } from '../model/types';
import { fetchAllFAQs } from './knowledge-api';

/**
 * Hook for fetching all FAQ documents from the knowledge base
 * Returns documents filtered by type='faq'
 */
export const useFetchAllFAQs = (
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) => {
  return useQuery<KnowledgeDocument[], Error>({
    queryKey: ['knowledge', 'faqs', 'all'],
    queryFn: async () => {
      const response = await fetchAllFAQs();
      return response.documents;
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes by default
  });
};