import { useQuery } from '@tanstack/react-query';
import { fetchDocumentFAQs } from './knowledge-api';

/**
 * Hook for fetching FAQs related to a specific document
 * Returns an array of FAQ strings for the given document
 */
export const useFetchDocumentFAQs = (
  docId: string | null | undefined,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) => {
  return useQuery<string[], Error>({
    queryKey: ['knowledge', 'document-faqs', docId],
    queryFn: async () => {
      if (!docId) throw new Error('Document ID is required');
      const response = await fetchDocumentFAQs(docId);
      // The API returns { doc_id, faqs: string[], message }
      return response.faqs || [];
    },
    enabled: (options?.enabled ?? true) && !!docId,
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes by default
  });
};