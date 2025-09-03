import { AopUploadHistory } from '@/src/features/aop/model/types';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useAopUploadFilteredSearch } from '@/src/hooks/useFilteredSearch';

export function useAopUploadFilters(
  uploads: AopUploadHistory[], 
  onFilterUploads: (filteredUploads: AopUploadHistory[]) => void
) {
  const [searchQuery, setSearchQuery] = useState('');

  // Use common filtered search hook
  const {
    data: searchResults,
    isLoading,
    updateFilter
  } = useAopUploadFilteredSearch({
    search: searchQuery
  });

  // Use search results when available, otherwise use provided uploads
  const filteredUploads = useMemo(() => {
    if (searchQuery && searchResults.length > 0) {
      return searchResults;
    }
    return uploads;
  }, [uploads, searchQuery, searchResults]);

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
  }, [filteredUploads]); // eslint-disable-line react-hooks/exhaustive-deps
  // We intentionally exclude onFilterUploads to avoid infinite loops

  return {
    // Filter states
    searchQuery,
    setSearchQuery: (value: string) => {
      setSearchQuery(value);
      updateFilter('search', value);
    },
    isSearching: isLoading,

    // Derived data
    filteredUploads,
  };
}