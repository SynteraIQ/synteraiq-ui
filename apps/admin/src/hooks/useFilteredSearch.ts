import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { useDebounce } from '@/src/hooks/useDebounce';

export interface FilterOptions {
  search?: string;
  department?: string;
  status?: string;
  type?: string;
  priority?: string;
  nature?: string;
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface UseFilteredSearchOptions<T> {
  endpoint: string;
  queryKey: string;
  filters?: FilterOptions;
  enabled?: boolean;
  staleTime?: number;
  transformResponse?: (data: any) => T[];
  debounceDelay?: number;
}

/**
 * Common hook for filtered search across different modules
 * Handles department filters, search queries, and other filters with debouncing
 */
export function useFilteredSearch<T>({
  endpoint,
  queryKey,
  filters = {},
  enabled = true,
  staleTime = 30000,
  transformResponse,
  debounceDelay = 300
}: UseFilteredSearchOptions<T>) {
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);
  
  // Debounce search query
  const debouncedSearch = useDebounce(localFilters.search || '', debounceDelay);

  // Build query parameters
  const buildQueryParams = useCallback(() => {
    const params = new URLSearchParams();
    
    // Add search with debounced value
    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    }
    
    // Add department filter (skip if 'all')
    if (localFilters.department && localFilters.department !== 'all') {
      params.set('department', localFilters.department);
    }
    
    // Add other filters (skip if 'all')
    if (localFilters.status && localFilters.status !== 'all') {
      params.set('status', localFilters.status);
    }
    
    if (localFilters.type && localFilters.type !== 'all') {
      params.set('type', localFilters.type);
    }
    
    if (localFilters.priority && localFilters.priority !== 'all') {
      params.set('priority', localFilters.priority);
    }
    
    if (localFilters.nature && localFilters.nature !== 'all') {
      params.set('nature', localFilters.nature);
    }
    
    // Add pagination
    params.set('page', (localFilters.page || 1).toString());
    params.set('page_size', (localFilters.page_size || 5).toString());
    
    // Add sorting
    if (localFilters.sort_by) {
      params.set('sort_by', localFilters.sort_by);
    }
    if (localFilters.sort_order) {
      params.set('sort_order', localFilters.sort_order);
    }
    
    return params;
  }, [debouncedSearch, localFilters]);

  // Check if any filters are active
  const hasActiveFilters = useCallback(() => {
    return !!(
      debouncedSearch ||
      (localFilters.department && localFilters.department !== 'all') ||
      (localFilters.status && localFilters.status !== 'all') ||
      (localFilters.type && localFilters.type !== 'all') ||
      (localFilters.priority && localFilters.priority !== 'all') ||
      (localFilters.nature && localFilters.nature !== 'all')
    );
  }, [debouncedSearch, localFilters]);

  // Fetch data with filters
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [queryKey, debouncedSearch, localFilters],
    queryFn: async () => {
      const params = buildQueryParams();
      const url = `${endpoint}?${params.toString()}`;
      
      const response = await fetchClient(url, {
        timeout: 10000,
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.status}`);
      }

      const result = await response.json();
      
      // Handle different response formats
      if (result.success && result.data) {
        return transformResponse ? transformResponse(result.data) : result.data;
      }
      
      // Direct array response
      if (Array.isArray(result)) {
        return transformResponse ? transformResponse(result) : result;
      }
      
      return [];
    },
    enabled: enabled && hasActiveFilters(),
    staleTime,
  });

  // Update filters
  const updateFilter = useCallback((key: keyof FilterOptions, value: any) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value,
      // Reset page when filters change
      page: key !== 'page' && key !== 'page_size' ? 1 : prev.page
    }));
  }, []);

  // Batch update filters
  const updateFilters = useCallback((newFilters: Partial<FilterOptions>) => {
    setLocalFilters(prev => ({
      ...prev,
      ...newFilters,
      // Reset page if non-pagination filters changed
      page: Object.keys(newFilters).some(key => key !== 'page' && key !== 'page_size') ? 1 : prev.page || 1
    }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setLocalFilters({
      page: 1,
      page_size: localFilters.page_size || 5,
      sort_by: localFilters.sort_by,
      sort_order: localFilters.sort_order
    });
  }, [localFilters.page_size, localFilters.sort_by, localFilters.sort_order]);

  // Update external filters
  useEffect(() => {
    if (filters) {
      setLocalFilters(prev => ({
        ...prev,
        ...filters
      }));
    }
  }, [filters]);

  return {
    // Data
    data: data || [],
    isLoading,
    error,
    
    // Filters
    filters: localFilters,
    debouncedSearch,
    hasActiveFilters: hasActiveFilters(),
    
    // Actions
    updateFilter,
    updateFilters,
    clearFilters,
    refetch,
    
    // Helpers
    buildQueryParams,
  };
}

/**
 * Hook specifically for project filters
 */
export function useProjectFilteredSearch(filters?: FilterOptions) {
  return useFilteredSearch({
    endpoint: '/finance/capex/aop/projects/search',
    queryKey: 'projects-filtered-search',
    filters: {
      sort_by: 'created_at',
      sort_order: 'desc',
      page_size: 100,
      ...filters
    },
    transformResponse: (data) => data || []
  });
}

/**
 * Hook specifically for AOP upload filters
 * TODO: This should be removed - the main useFetchAOPUploadHistory hook should handle search
 * Backend should provide unified search/list endpoint instead of separate filtering logic
 */
export function useAopUploadFilteredSearch(filters?: FilterOptions) {
  return useFilteredSearch({
    endpoint: '/finance/capex/aop/uploads/search',
    queryKey: 'aop-uploads-filtered-search',
    filters: {
      sort_by: 'uploaded_at',
      sort_order: 'desc',
      page_size: 100,
      ...filters
    },
    transformResponse: (data) => data || []
  });
}

/**
 * Hook specifically for proposal filters
 */
export function useProposalFilteredSearch(filters?: FilterOptions) {
  return useFilteredSearch({
    endpoint: '/finance/capex/proposals/search',
    queryKey: 'proposals-filtered-search',
    filters: {
      sort_by: 'created_at',
      sort_order: 'desc',
      page_size: 100,
      ...filters
    },
    transformResponse: (data) => data || []
  });
}

/**
 * Hook specifically for approval filters
 */
export function useApprovalFilteredSearch(filters?: FilterOptions) {
  return useFilteredSearch({
    endpoint: '/finance/capex/approvals/search',
    queryKey: 'approvals-filtered-search',
    filters: {
      sort_by: 'created_at',
      sort_order: 'desc',
      page_size: 100,
      ...filters
    },
    transformResponse: (data) => data || []
  });
}