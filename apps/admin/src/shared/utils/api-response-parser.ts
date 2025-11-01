/**
 * Common utility for parsing API responses with various formats
 */

/**
 * Generic paginated response structure from backend
 */
export interface PaginatedResponse<T> {
  success?: boolean;
  data?: T[] | T;
  items?: T[];
  results?: T[];
  message?: string;
  timestamp?: string;
  meta?: {
    pagination?: {
      page: number;
      page_size: number;
      total: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    };
  };
  // Legacy fields
  history?: T[];
  projects?: T[];
  proposals?: T[];
  approvals?: T[];
}

/**
 * Parse paginated response data from various backend formats
 * @deprecated Use direct data extraction in each API hook instead
 * Each component should handle its own response format
 */
export function parsePaginatedData<T>(response: PaginatedResponse<T> | T[]): T[] {
  // Direct array response
  if (Array.isArray(response)) {
    return response;
  }

  // Check for success flag with data
  if (response.success && response.data) {
    // data might be an array or single item
    if (Array.isArray(response.data)) {
      return response.data;
    }
    // If data is a single item, wrap in array
    if (response.data && typeof response.data === 'object') {
      return [response.data];
    }
  }

  // Check for data without success flag
  if (response.data && Array.isArray(response.data)) {
    return response.data;
  }

  // Check for items field
  if (response.items && Array.isArray(response.items)) {
    return response.items;
  }

  // Check for results field
  if (response.results && Array.isArray(response.results)) {
    return response.results;
  }

  // Check for domain-specific fields (legacy support)
  if (response.history && Array.isArray(response.history)) {
    return response.history;
  }
  if (response.projects && Array.isArray(response.projects)) {
    return response.projects;
  }
  if (response.proposals && Array.isArray(response.proposals)) {
    return response.proposals;
  }
  if (response.approvals && Array.isArray(response.approvals)) {
    return response.approvals;
  }

  // If success is true but no data found, return empty array
  if (response.success === true) {
    return [];
  }

  // Default to empty array if no recognized structure
  console.warn('Unrecognized API response structure:', response);
  return [];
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