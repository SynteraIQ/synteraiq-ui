import { useQuery } from '@tanstack/react-query';
import { fetchDocumentTags } from './knowledge-api';
import { TagsResponse } from '../model/types';

/**
 * Hook to fetch all available document tags
 * Uses React Query for caching and state management
 */
export const useFetchDocumentTags = () => {
  return useQuery<TagsResponse, Error>({
    queryKey: ['knowledge', 'tags'],
    queryFn: fetchDocumentTags,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
    refetchOnWindowFocus: false,
  });
};