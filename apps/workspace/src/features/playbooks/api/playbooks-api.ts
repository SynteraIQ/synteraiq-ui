/**
 * Playbooks API Client for Workspace App
 * 
 * Uses the shared platform-api package's fetchClient pattern
 * Matches the interface expected by admin app's useFetchPlaybooks
 */

import { createFetchClient } from '@synteraiq/platform-api';
import Cookies from 'js-cookie';
import { useQuery } from '@tanstack/react-query';
import { env } from "@/src/config/env";

const API_URL = (env.API_URL || 'http://localhost:8000').replace(/\/$/, '');
const API_BASE_URL = API_URL.includes('/api/v1') ? API_URL : `${API_URL}/api/v1`;

/**
 * Refresh access token using refresh token from cookies
 */
async function refreshAccessToken(): Promise<string | null> {
  try {
    const refreshToken = Cookies.get('refresh_token');
    if (!refreshToken) {
      console.error('Refresh token not found');
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      credentials: 'include',
    });

    if (!response.ok) {
      console.error('Token refresh failed:', response.status);
      return null;
    }

    const data = await response.json();
    const newAccessToken = data?.access_token;

    if (newAccessToken) {
      Cookies.set('access_token', newAccessToken, {
        expires: 7,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      });
      return newAccessToken;
    }

    return null;
  } catch (error) {
    console.error('Token refresh error:', error);
    return null;
  }
}

// Create fetch client with auth support
const fetchClient = createFetchClient({
  apiUrl: API_BASE_URL,
  defaultTimeout: 60000,
  enableRetry: true,
  maxRetries: 1,
  getAuthToken: () => Cookies.get('access_token') || null,
  refreshToken: refreshAccessToken,
  onAuthError: () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  },
});

/**
 * Query parameters for fetching playbooks
 */
export interface FetchPlaybooksParams {
  page?: number;
  page_size?: number;
  workspace_id?: string;
  department_id?: string;
  domain?: string;
  status?: string;
  is_custom?: boolean;
}

/**
 * Playbook interface (matches admin app)
 */
export interface Playbook {
  id: string;
  code: string;
  name: string;
  version: string;
  domain: string;
  description?: string;
  status: string;
  is_custom: boolean;
  manifest?: any;
  created_at?: string;
  updated_at?: string;
  slug?: string;
  playbook_type?: string;
  icon?: string;
  route_base?: string;
  navigation?: any;
}

/**
 * Paginated list response format (matches admin app)
 */
export interface PaginatedListResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

type PlaybooksResponse = PaginatedListResponse<Playbook>;

/**
 * Build query parameters for API calls
 */
function buildQueryParams(params: Record<string, unknown> = {}): URLSearchParams {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (value !== 'all') {
        queryParams.set(key, String(value));
      }
    }
  });
  
  return queryParams;
}

/**
 * Parse list response with pagination (matches admin app format)
 */
function parseListResponse<T>(
  response: any,
  defaultPage: number = 1,
  defaultPageSize: number = 20
): PaginatedListResponse<T> {
  if (!response.success) {
    throw new Error(response.message || 'API request failed');
  }

  if (!Array.isArray(response.data)) {
    throw new Error('Expected data to be an array');
  }

  const pagination = response.meta?.pagination || {};
  
  return {
    items: response.data,
    total: pagination.total || response.data.length,
    page: pagination.page || defaultPage,
    page_size: pagination.page_size || defaultPageSize,
    total_pages: pagination.total_pages || Math.ceil((pagination.total || response.data.length) / (pagination.page_size || defaultPageSize)),
  };
}

/**
 * Hook to fetch playbooks list from the API (matches admin app's useFetchPlaybooks interface)
 */
export function useFetchPlaybooks(params?: FetchPlaybooksParams) {
  const {
    page = 1,
    page_size = 20,
    workspace_id,
    department_id,
    domain,
    status,
    is_custom
  } = params || {};

  return useQuery<PlaybooksResponse>({
    queryKey: ['playbooks', page, page_size, workspace_id, department_id, domain, status, is_custom],
    queryFn: async (): Promise<PlaybooksResponse> => {
      const queryParams = buildQueryParams({
        page,
        page_size,
        workspace_id,
        department_id,
        domain,
        status,
        is_custom,
        sort_by: 'created_at',
        sort_order: 'desc'
      });

      const url = `/core/playbooks?${queryParams.toString()}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch playbooks');
      }

      const result = await response.json();
      return parseListResponse<Playbook>(result, page, page_size);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

