import { useState, useCallback, useMemo } from 'react';

export interface PaginationState {
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
}

export interface PaginationActions {
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  resetToFirstPage: () => void;
  setTotalPages: (totalPages: number) => void;
  setTotalCount: (totalCount: number) => void;
}

export interface UsePaginationOptions {
  initialPage?: number;
  initialPageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

export interface UsePaginationReturn extends PaginationState, PaginationActions {}

/**
 * Hook to manage pagination state
 *
 * @param options - Configuration options for pagination
 * @returns Pagination state and handlers
 *
 * @example
 * ```tsx
 * const pagination = usePagination({ initialPageSize: 15 });
 *
 * // Use with API call
 * const { data } = useFetchItems({
 *   page: pagination.currentPage,
 *   page_size: pagination.pageSize,
 * });
 *
 * // Update total from API response
 * useEffect(() => {
 *   if (data) {
 *     pagination.setTotalPages(data.total_pages);
 *     pagination.setTotalCount(data.total);
 *   }
 * }, [data]);
 * ```
 */
export function usePagination(options: UsePaginationOptions = {}): UsePaginationReturn {
  const {
    initialPage = 1,
    initialPageSize = 15,
    onPageChange,
    onPageSizeChange,
  } = options;

  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    onPageChange?.(page);
  }, [onPageChange]);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
    onPageSizeChange?.(newPageSize);
  }, [onPageSizeChange]);

  const resetToFirstPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  return useMemo(() => ({
    currentPage,
    pageSize,
    totalPages,
    totalCount,
    handlePageChange,
    handlePageSizeChange,
    resetToFirstPage,
    setTotalPages,
    setTotalCount,
  }), [
    currentPage,
    pageSize,
    totalPages,
    totalCount,
    handlePageChange,
    handlePageSizeChange,
    resetToFirstPage,
  ]);
}
