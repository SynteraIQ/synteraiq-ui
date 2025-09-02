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
 * Create a paginated response from an array of items
 * @param items - Array of items to paginate
 * @param params - Pagination parameters (page, page_size)
 * @returns Paginated response with metadata
 */
export function createPaginatedResponse<T>(
  items: T[],
  params: PaginationParams = {}
): PaginatedResponse<T> {
  const page = params.page || 1;
  const pageSize = params.page_size || 25;
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  
  return {
    items,
    total: totalItems,
    page,
    page_size: pageSize,
    total_pages: totalPages,
  };
}

/**
 * Build query parameters for pagination
 * @param params - Object containing query parameters
 * @returns URLSearchParams instance
 */
export function buildQueryParams(params: Record<string, any> = {}): URLSearchParams {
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

/**
 * Extract pagination params from a larger params object
 * @param params - Object potentially containing pagination params
 * @returns Object with only pagination params
 */
export function extractPaginationParams(params: any): PaginationParams {
  return {
    page: params.page,
    page_size: params.page_size,
  };
}

/**
 * Merge pagination metadata with existing response
 * @param response - Original response object
 * @param items - Array of items
 * @param params - Pagination parameters
 * @returns Response with pagination metadata
 */
export function mergePaginationMetadata<T>(
  response: any,
  items: T[],
  params: PaginationParams = {}
): any {
  const paginationMeta = createPaginatedResponse(items, params);
  
  return {
    ...response,
    ...paginationMeta,
  };
}