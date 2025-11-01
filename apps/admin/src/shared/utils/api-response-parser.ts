/**
 * Standardized API Response Parser
 *
 * ⚠️ MANDATORY FOR ALL NEW API HOOKS ⚠️
 *
 * This parser enforces the standardized backend response format.
 * ALL new API integrations MUST use these parsers.
 *
 * 📖 Full Documentation: @see ./API_STANDARDS.md
 *
 * Supported Format:
 * - List endpoints: {success: true, data: [...], meta: {pagination: {...}}}
 * - Single item endpoints: {success: true, data: {...}}
 *
 * ❌ No backward compatibility - maintains code clarity and maintainability
 *
 * @example List Endpoint
 * ```typescript
 * const result = await response.json();
 * return parseListResponse<YourType>(result, page, page_size);
 * ```
 *
 * @example Single Item Endpoint
 * ```typescript
 * const result = await response.json();
 * return parseItemResponse<YourType>(result);
 * ```
 */

/**
 * Standardized backend response structure
 */
interface StandardizedApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    pagination?: PaginationMeta;
    [key: string]: unknown;
  };
}

/**
 * Paginated list response format returned to components
 */
export interface PaginatedListResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

/**
 * Parse standardized list response with pagination
 * Use this for all list/search endpoints that return arrays
 *
 * @param response - Raw API response
 * @param defaultPage - Default page number if not in response
 * @param defaultPageSize - Default page size if not in response
 * @returns Standardized paginated list response
 * @throws Error if response format is invalid
 */
export function parseListResponse<T>(
  response: unknown,
  defaultPage: number = 1,
  defaultPageSize: number = 20
): PaginatedListResponse<T> {
  const result = response as StandardizedApiResponse<T[]>;

  // Validate success flag
  if (!result.success) {
    throw new Error(result.message || 'API request failed');
  }

  // Validate data is an array
  if (!Array.isArray(result.data)) {
    console.error('Invalid API response - data is not an array:', result);
    throw new Error('Expected data to be an array');
  }

  // Extract pagination from meta.pagination
  const pagination = result.meta?.pagination || {};

  return {
    items: result.data,
    total: pagination.total ?? result.data.length,
    page: pagination.page ?? defaultPage,
    page_size: pagination.page_size ?? defaultPageSize,
    total_pages: pagination.total_pages ?? Math.ceil((pagination.total ?? result.data.length) / (pagination.page_size ?? defaultPageSize)),
  };
}

/**
 * Parse standardized single item response
 * Use this for GET/POST/PUT/PATCH endpoints that return a single object
 *
 * @param response - Raw API response
 * @returns The data object
 * @throws Error if response format is invalid
 */
export function parseItemResponse<T>(response: unknown): T {
  const result = response as StandardizedApiResponse<T>;

  // Validate success flag
  if (!result.success) {
    throw new Error(result.message || 'API request failed');
  }

  // Return the data object
  return result.data;
}

/**
 * Pagination metadata structure
 */
export interface PaginationMeta {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

/**
 * Extract pagination metadata from response
 */
export function extractPaginationMeta(response: Record<string, unknown>): PaginationMeta | null {
  // Check for meta.pagination
  const meta = response.meta as Record<string, unknown> | undefined;
  if (meta && typeof meta === 'object' && 'pagination' in meta) {
    return meta.pagination as PaginationMeta;
  }

  // Check for direct pagination fields
  if (typeof response.page === 'number' && typeof response.total === 'number') {
    const pageSize = (typeof response.page_size === 'number' ? response.page_size :
                     typeof response.pageSize === 'number' ? response.pageSize : 20);
    const totalPages = (typeof response.total_pages === 'number' ? response.total_pages :
                       typeof response.totalPages === 'number' ? response.totalPages :
                       Math.ceil(response.total / pageSize));
    return {
      page: response.page,
      page_size: pageSize,
      total: response.total,
      total_pages: totalPages,
      has_next: response.has_next === true || response.hasNext === true,
      has_prev: response.has_prev === true || response.hasPrev === true,
    };
  }

  return null;
}

/**
 * Parse a complete paginated response with data and metadata
 */
export function parsePaginatedResponse<T>(response: Record<string, unknown>): {
  data: Record<string, unknown>;
  pagination: PaginationMeta | null;
  message?: string;
} {
  return {
    data: response,
    pagination: extractPaginationMeta(response),
    message: typeof response.message === 'string' ? response.message : undefined,
  };
}