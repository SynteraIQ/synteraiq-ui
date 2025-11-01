/**
 * Common pagination utilities for API responses
 */

/**
 * @deprecated DO NOT USE - Use PaginatedListResponse from api-response-parser instead
 *
 * ❌ This type is deprecated and will be removed in a future version.
 *
 * ✅ Use instead:
 * ```typescript
 * import { PaginatedListResponse } from '@/src/shared/utils/api-response-parser';
 * ```
 *
 * 📖 See: apps/admin/src/shared/utils/API_STANDARDS.md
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
