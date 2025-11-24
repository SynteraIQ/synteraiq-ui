import { useState, useCallback, useMemo } from 'react';
import { useDebounce } from './useDebounce';

export interface UseSearchWithDebounceOptions {
  debounceMs?: number;
  initialValue?: string;
  onSearchChange?: (query: string) => void;
}

export interface UseSearchWithDebounceReturn {
  searchQuery: string;
  debouncedSearchQuery: string;
  setSearchQuery: (query: string) => void;
  clearSearch: () => void;
}

/**
 * Hook to manage search state with debouncing
 *
 * @param options - Configuration options
 * @returns Search state and handlers
 *
 * @example
 * ```tsx
 * const search = useSearchWithDebounce({
 *   debounceMs: 300,
 *   onSearchChange: () => pagination.resetToFirstPage(),
 * });
 *
 * // Use debounced value with API
 * const { data } = useFetchItems({
 *   search: search.debouncedSearchQuery || undefined,
 * });
 * ```
 */
export function useSearchWithDebounce(
  options: UseSearchWithDebounceOptions = {}
): UseSearchWithDebounceReturn {
  const { debounceMs = 300, initialValue = '', onSearchChange } = options;

  const [searchQuery, setSearchQueryState] = useState(initialValue);
  const debouncedSearchQuery = useDebounce(searchQuery, debounceMs);

  const setSearchQuery = useCallback((query: string) => {
    setSearchQueryState(query);
    onSearchChange?.(query);
  }, [onSearchChange]);

  const clearSearch = useCallback(() => {
    setSearchQueryState('');
    onSearchChange?.('');
  }, [onSearchChange]);

  return useMemo(() => ({
    searchQuery,
    debouncedSearchQuery,
    setSearchQuery,
    clearSearch,
  }), [
    searchQuery,
    debouncedSearchQuery,
    setSearchQuery,
    clearSearch,
  ]);
}
