import { AopUploadHistory } from '@/src/features/aop/model/types';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

export function useAopUploadFilters(
  uploads: AopUploadHistory[], 
  onFilterUploads: (filteredUploads: AopUploadHistory[]) => void
) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce the search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch filtered results from search endpoint when query changes
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['aop-search', debouncedQuery],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (debouncedQuery) {
        searchParams.set('search', debouncedQuery);
      }
      searchParams.set('page', '1');
      searchParams.set('page_size', '100');
      searchParams.set('sort_by', 'uploaded_at');
      searchParams.set('sort_order', 'desc');
      
      const response = await fetchClient(`/finance/capex/aop/uploads/search?${searchParams.toString()}`, {
        timeout: 10000,
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
      }

      const data = await response.json();
      return data.data || [];
    },
    enabled: !!debouncedQuery, // Only run query when there's a search term
    staleTime: 30000,
  });

  // Use search results when available, otherwise use provided uploads
  const filteredUploads = useMemo(() => {
    if (debouncedQuery && searchResults) {
      return searchResults;
    }
    return uploads;
  }, [uploads, debouncedQuery, searchResults]);

  // Use ref to track previous filtered uploads to avoid unnecessary calls
  const prevFilteredUploadsRef = useRef<AopUploadHistory[]>([]);
  
  useEffect(() => {
    // Only call onFilterUploads if the filtered results actually changed
    const hasChanged = filteredUploads.length !== prevFilteredUploadsRef.current.length ||
      filteredUploads.some((u: AopUploadHistory, i: number) => u.id !== prevFilteredUploadsRef.current[i]?.id);
    
    if (hasChanged) {
      prevFilteredUploadsRef.current = filteredUploads;
      onFilterUploads(filteredUploads);
    }
  }, [filteredUploads, onFilterUploads]);

  return {
    // Filter states
    searchQuery,
    setSearchQuery,
    isSearching: isLoading,

    // Derived data
    filteredUploads,
  };
}