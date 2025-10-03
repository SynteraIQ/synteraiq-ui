import { useQuery } from '@tanstack/react-query';
import { TopicsResponse, TopicItemWithDocuments } from '../model/types';
import { fetchKnowledgeTopics } from './knowledge-api';
import { mapTopicsWithDocumentIds } from '../model/mappers';

/**
 * Hook for fetching all unique topics from the knowledge documents
 * Transforms the API response to sidebar-compatible format with document IDs
 */
export const useFetchKnowledgeTopics = (
  options?: {
    enabled?: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) => {
  return useQuery<TopicItemWithDocuments[], Error>({
    queryKey: ['knowledge', 'topics'],
    queryFn: async () => {
      const response: TopicsResponse = await fetchKnowledgeTopics();
      return mapTopicsWithDocumentIds(response.topics);
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
    staleTime: options?.staleTime ?? 5 * 60 * 1000, // 5 minutes by default
  });
};