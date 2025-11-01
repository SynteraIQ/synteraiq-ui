/**
 * Common pagination utilities for API responses
 */

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PaginationParams {
  page?: number;
  page_size?: number;
}

/**
 * Build query parameters for pagination
 * @param params - Object containing query parameters
 * @returns URLSearchParams instance
 */
export function buildQueryParams(params: Record<string, unknown> = {}): URLSearchParams {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      // Skip 'all' values as they typically mean no filter
      if (value !== 'all') {
        queryParams.set(key, String(value));
      }
    }
  });
  
  return queryParams;
}
