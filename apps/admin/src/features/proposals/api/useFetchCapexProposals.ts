import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { Proposal } from '@/src/features/proposals/model/types';
import { PaginatedResponse, buildQueryParams, createPaginatedResponse } from '@/src/utils/pagination-utils';

export interface FetchCapexProposalsParams {
  id?: string;
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  department?: string;
  priority?: string;
  type?: string;
}

// Backend response wrapper
interface BackendResponse {
  success: boolean;
  data: Proposal[];
  message: string;
  timestamp: string;
  meta: {
    pagination: {
      page: number;
      page_size: number;
      total: number;
      total_pages: number;
      has_next: boolean;
      has_prev: boolean;
    }
  }
}

// Use common PaginatedResponse type with additional fields
export interface FetchCapexProposalsResponse extends PaginatedResponse<Proposal> {
  has_next?: boolean;
  has_prev?: boolean;
}



export const useFetchCapexProposals = (params: FetchCapexProposalsParams = {}) => {
  const { page = 1, page_size = 10, status, search, department, priority, type } = params;

  return useQuery<FetchCapexProposalsResponse>({
    queryKey: ['capex-proposals', page, page_size, status, search, department, priority, type],
    queryFn: async () => {
      // Use common utility to build query params
      const queryParams = buildQueryParams({
        page,
        page_size,
        status,
        search,
        department,
        priority,
        type,
        sort_by: 'created_at',
        sort_order: 'desc'
      });

      // Always use search endpoint for consistency
      const response = await fetchClient(`/finance/capex/proposals/search?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposals');
      }

      const backendData: BackendResponse = await response.json();

      // Handle backend response with pagination metadata
      if (backendData.meta?.pagination) {
        // Backend provides full pagination metadata
        return {
          items: backendData.data || [],
          total: backendData.meta.pagination.total || 0,
          page: backendData.meta.pagination.page || 1,
          page_size: backendData.meta.pagination.page_size || 10,
          total_pages: backendData.meta.pagination.total_pages || 1,
          has_next: backendData.meta.pagination.has_next || false,
          has_prev: backendData.meta.pagination.has_prev || false,
        };
      }
      
      // Fallback: create pagination metadata from items
      const paginatedResponse = createPaginatedResponse(backendData.data || [], { page, page_size });
      return {
        ...paginatedResponse,
        has_next: false,
        has_prev: false,
      };
    },
  });
};