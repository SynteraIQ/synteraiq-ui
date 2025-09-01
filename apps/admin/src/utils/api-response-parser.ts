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
 * Handles multiple response structures:
 * 1. { success: true, data: [...] }
 * 2. { success: true, items: [...] }
 * 3. { success: true, results: [...] }
 * 4. { success: true, history/projects/proposals/approvals: [...] }
 * 5. Direct array response [...]
 * 6. { data: [...] } without success flag
 */
export function parsePaginatedData<T>(response: any): T[] {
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
export function extractPaginationMeta(response: any): PaginationMeta | null {
  // Check for meta.pagination
  if (response.meta?.pagination) {
    return response.meta.pagination;
  }

  // Check for direct pagination fields
  if (response.page !== undefined && response.total !== undefined) {
    return {
      page: response.page,
      page_size: response.page_size || response.pageSize || 20,
      total: response.total,
      total_pages: response.total_pages || response.totalPages || Math.ceil(response.total / (response.page_size || 20)),
      has_next: response.has_next || response.hasNext || false,
      has_prev: response.has_prev || response.hasPrev || false,
    };
  }

  return null;
}

/**
 * Parse a complete paginated response with data and metadata
 */
export function parsePaginatedResponse<T>(response: any): {
  data: T[];
  pagination: PaginationMeta | null;
  message?: string;
} {
  return {
    data: parsePaginatedData<T>(response),
    pagination: extractPaginationMeta(response),
    message: response.message,
  };
}