/**
 * Common reusable hook pattern for filter-based paginated API calls
 * 
 * This hook manages filter state, pagination, search, and sorting,
 * automatically triggering API calls when any filter changes.
 * 
 * Usage:
 * ```ts
 * const {
 *   filterValues,
 *   handleFilterChange,
 *   searchQuery,
 *   setSearchQuery,
 *   currentPage,
 *   pageSize,
 *   handlePageChange,
 *   handlePageSizeChange,
 *   sortBy,
 *   sortOrder,
 *   handleSort,
 *   clearFilters,
 * } = useFilteredList({
 *   initialFilters: { status: 'all', type: 'all' },
 *   onFiltersChange: (filters) => {
 *     // Map filters to API params and trigger refetch
 *   }
 * });
 * ```
 */

import { useState, useCallback, useMemo, useEffect } from 'react';

export interface FilteredListOptions<TFilters extends Record<string, string>> {
  /**
   * Initial filter values (e.g., { status: 'all', department: 'all' })
   */
  initialFilters: TFilters;
  
  /**
   * Callback when filters change (including search, sort, pagination)
   * This should trigger an API refetch with the new params
   */
  onFiltersChange?: (params: FilteredListParams<TFilters>) => void;
  
  /**
   * Initial page number (default: 1)
   */
  initialPage?: number;
  
  /**
   * Initial page size (default: 10)
   */
  initialPageSize?: number;
  
  /**
   * Initial sort field (default: 'created_at')
   */
  initialSortBy?: string;
  
  /**
   * Initial sort order (default: 'asc')
   */
  initialSortOrder?: 'asc' | 'desc';
  
  /**
   * Debounce delay for search (default: 300ms)
   */
  searchDebounceMs?: number;
}

export interface FilteredListParams<TFilters extends Record<string, string>> {
  filters: TFilters;
  searchQuery: string;
  currentPage: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface FilteredListState<TFilters extends Record<string, string>> {
  filterValues: TFilters;
  searchQuery: string;
  currentPage: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  handleFilterChange: (key: keyof TFilters, value: string) => void;
  setSearchQuery: (query: string) => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (size: number) => void;
  handleSort: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  clearFilters: () => void;
}

/**
 * Debounce utility
 */
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function useFilteredList<TFilters extends Record<string, string>>(
  options: FilteredListOptions<TFilters>
): FilteredListState<TFilters> {
  const {
    initialFilters,
    onFiltersChange,
    initialPage = 1,
    initialPageSize = 10,
    initialSortBy = 'created_at',
    initialSortOrder = 'asc',
    searchDebounceMs = 300,
  } = options;

  // Filter state
  const [filterValues, setFilterValues] = useState<TFilters>(initialFilters);
  
  // Search state
  const [searchQuery, setSearchQueryState] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, searchDebounceMs);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  
  // Sorting state
  const [sortBy, setSortBy] = useState(initialSortBy);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(initialSortOrder);

  // Handle filter changes
  const handleFilterChange = useCallback((key: keyof TFilters, value: string) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value,
    }));
    setCurrentPage(1); // Reset to first page when filters change
  }, []);

  // Handle search change
  const setSearchQuery = useCallback((query: string) => {
    setSearchQueryState(query);
    setCurrentPage(1); // Reset to first page when searching
  }, []);

  // Handle pagination
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when changing page size
  }, []);

  // Handle sorting
  const handleSort = useCallback((newSortBy: string, newSortOrder: 'asc' | 'desc') => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    setCurrentPage(1); // Reset to first page when sorting
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilterValues(initialFilters);
    setSearchQueryState('');
    setCurrentPage(1);
    setSortBy(initialSortBy);
    setSortOrder(initialSortOrder);
  }, [initialFilters, initialSortBy, initialSortOrder]);

  // Trigger API call when any filter/sort/pagination/search changes
  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange({
        filters: filterValues,
        searchQuery: debouncedSearchQuery,
        currentPage,
        pageSize,
        sortBy,
        sortOrder,
      });
    }
  }, [filterValues, debouncedSearchQuery, currentPage, pageSize, sortBy, sortOrder, onFiltersChange]);

  return {
    filterValues,
    searchQuery,
    currentPage,
    pageSize,
    sortBy,
    sortOrder,
    handleFilterChange,
    setSearchQuery,
    handlePageChange,
    handlePageSizeChange,
    handleSort,
    clearFilters,
  };
}

