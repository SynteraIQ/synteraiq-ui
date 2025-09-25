import { useQuery } from '@tanstack/react-query';
import { TopicItem } from '../model/types';
import { fetchDocumentTopics } from './knowledge-api';
import { mapTopicsToSidebarFormat } from '../model/mappers';

/**
 * Hook for fetching topics specific to a single document
 * Transforms the API response to sidebar-compatible format
 */
export const useFetchDocumentTopics = (
  docId: string | null | undefined,
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) => {
  return useQuery<TopicItem[], Error>({
    queryKey: ['knowledge', 'document-topics', docId],
    queryFn: async () => {
      if (!docId) throw new Error('Document ID is required');
      const response = await fetchDocumentTopics(docId);
      return mapTopicsToSidebarFormat(response.topics);
    },
    enabled: (options?.enabled ?? true) && !!docId,
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes by default
  });
};