import { useQuery } from '@tanstack/react-query';
import { fetchKnowledgeInsights, KnowledgeInsightsResponse } from './knowledge-api';

export const useFetchKnowledgeInsights = (days: number = 30) => {
  return useQuery<KnowledgeInsightsResponse, Error>({
    queryKey: ['knowledge', 'insights', days],
    queryFn: () => fetchKnowledgeInsights(days),
    staleTime: 60_000,
  });
};
