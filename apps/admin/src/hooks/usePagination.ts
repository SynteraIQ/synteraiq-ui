'use client';

import { useState, useCallback, useMemo } from 'react';

/**
 * Generic pagination state and handlers
 */
export interface PaginationState {
  currentPage: number;
  pageSize: number;
}

/**
 * Pagination info derived from data
 */
export interface PaginationInfo {
  totalCount: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Complete pagination result
 */
export interface UsePaginationResult<T> extends PaginationState, PaginationInfo {
  paginatedData: T[];
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  resetPagination: () => void;
  goToFirstPage: () => void;
  goToLastPage: () => void;
  goToNextPage: () => void;
  goToPreviousPage: () => void;
}

/**
 * Options for pagination hook
 */
export interface UsePaginationOptions {
  initialPage?: number;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  persistState?: boolean; // Whether to persist in sessionStorage
  storageKey?: string; // Key for sessionStorage
}

/**
 * Reusable pagination hook for client-side pagination
 * 
 * @param data - The full dataset to paginate
 * @param options - Configuration options
 * @returns Pagination state and handlers
 * 
 * @example
 * ```tsx
 * const { paginatedData, currentPage, totalPages, handlePageChange } = usePagination(
 *   projects,
 *   { initialPageSize: 10 }
 * );
 * ```
 */
export function usePagination<T>(
  data: T[],
  options: UsePaginationOptions = {}
): UsePaginationResult<T> {
  const {
    initialPage = 1,
    initialPageSize = 5,
    persistState = false,
    storageKey = 'pagination-state'
  } = options;

  // Initialize state from sessionStorage if persistence is enabled
  const getInitialState = (): PaginationState => {
    if (persistState && typeof window !== 'undefined') {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          return {
            currentPage: parsed.currentPage || initialPage,
            pageSize: parsed.pageSize || initialPageSize
          };
        } catch {
          // Invalid stored data, use defaults
        }
      }
    }
    return { currentPage: initialPage, pageSize: initialPageSize };
  };

  const [state, setState] = useState<PaginationState>(getInitialState);

  // Persist state changes to sessionStorage
  const updateState = useCallback((newState: Partial<PaginationState>) => {
    setState(prev => {
      const updated = { ...prev, ...newState };
      if (persistState && typeof window !== 'undefined') {
        sessionStorage.setItem(storageKey, JSON.stringify(updated));
      }
      return updated;
    });
  }, [persistState, storageKey]);

  // Calculate pagination info
  const paginationInfo = useMemo((): PaginationInfo => {
    const totalCount = data.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / state.pageSize));
    
    // Ensure current page is within bounds
    const validCurrentPage = Math.min(Math.max(1, state.currentPage), totalPages);
    
    const startIndex = (validCurrentPage - 1) * state.pageSize;
    const endIndex = Math.min(startIndex + state.pageSize, totalCount);
    
    return {
      totalCount,
      totalPages,
      startIndex,
      endIndex,
      hasNextPage: validCurrentPage < totalPages,
      hasPreviousPage: validCurrentPage > 1
    };
  }, [data.length, state.currentPage, state.pageSize]);

  // Get paginated data
  const paginatedData = useMemo(() => {
    return data.slice(paginationInfo.startIndex, paginationInfo.endIndex);
  }, [data, paginationInfo.startIndex, paginationInfo.endIndex]);

  // Page change handler
  const handlePageChange = useCallback((page: number) => {
    const validPage = Math.min(Math.max(1, page), paginationInfo.totalPages);
    updateState({ currentPage: validPage });
  }, [paginationInfo.totalPages, updateState]);

  // Page size change handler
  const handlePageSizeChange = useCallback((pageSize: number) => {
    // When page size changes, try to maintain the first visible item
    const firstItemIndex = (state.currentPage - 1) * state.pageSize;
    const newPage = Math.floor(firstItemIndex / pageSize) + 1;
    
    updateState({
      pageSize,
      currentPage: Math.max(1, newPage)
    });
  }, [state.currentPage, state.pageSize, updateState]);

  // Navigation helpers
  const resetPagination = useCallback(() => {
    updateState({ currentPage: 1, pageSize: initialPageSize });
  }, [initialPageSize, updateState]);

  const goToFirstPage = useCallback(() => {
    handlePageChange(1);
  }, [handlePageChange]);

  const goToLastPage = useCallback(() => {
    handlePageChange(paginationInfo.totalPages);
  }, [handlePageChange, paginationInfo.totalPages]);

  const goToNextPage = useCallback(() => {
    if (paginationInfo.hasNextPage) {
      handlePageChange(state.currentPage + 1);
    }
  }, [handlePageChange, paginationInfo.hasNextPage, state.currentPage]);

  const goToPreviousPage = useCallback(() => {
    if (paginationInfo.hasPreviousPage) {
      handlePageChange(state.currentPage - 1);
    }
  }, [handlePageChange, paginationInfo.hasPreviousPage, state.currentPage]);

  // Adjust current page if it's out of bounds after data changes
  useMemo(() => {
    if (state.currentPage > paginationInfo.totalPages && paginationInfo.totalPages > 0) {
      handlePageChange(paginationInfo.totalPages);
    }
  }, [state.currentPage, paginationInfo.totalPages, handlePageChange]);

  return {
    // Data
    paginatedData,
    
    // State
    currentPage: Math.min(state.currentPage, paginationInfo.totalPages),
    pageSize: state.pageSize,
    
    // Info
    ...paginationInfo,
    
    // Handlers
    handlePageChange,
    handlePageSizeChange,
    resetPagination,
    goToFirstPage,
    goToLastPage,
    goToNextPage,
    goToPreviousPage
  };
}

/**
 * Hook for server-side pagination
 * Manages pagination state without data slicing (assumes data is already paginated from server)
 */
export function useServerPagination(
  totalCount: number,
  options: UsePaginationOptions = {}
): Omit<UsePaginationResult<never>, 'paginatedData'> {
  const {
    initialPage = 1,
    initialPageSize = 5,
    persistState = false,
    storageKey = 'server-pagination-state'
  } = options;

  // Use the same state management as client-side
  const result = usePagination(Array(totalCount).fill(null), {
    ...options,
    persistState,
    storageKey
  });

  // Return everything except paginatedData
  const { paginatedData, ...rest } = result;
  return rest;
}