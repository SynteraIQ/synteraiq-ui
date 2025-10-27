import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { Proposal } from '@/src/features/proposals/model/types';
import { PaginatedResponse, buildQueryParams } from '@/src/utils/pagination-utils';

export interface FetchCapexProposalsParams {
  id?: string;
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  department?: string;
  priority?: string;
  type?: string;
  playbook_id?: string; // Filter by playbook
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
  const { page = 1, page_size = 5, status, search, department, priority, type, playbook_id } = params;

  return useQuery<FetchCapexProposalsResponse>({
    queryKey: ['capex-proposals', page, page_size, status, search, department, priority, type, playbook_id],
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
        playbook_id,
        sort_by: 'created_at',
        sort_order: 'desc'
      });

      // Always use search endpoint for consistency
      const response = await fetchClient(`/finance/capex/proposals/search?${queryParams}`);

      if (!response.ok) {
        throw new Error('Failed to fetch CAPEX proposals');
      }

      // Get response text first to handle empty responses
      const responseText = await response.text();
      
      // Handle empty response
      if (!responseText || responseText.trim() === '') {
        return {
          items: [],
          total: 0,
          page: 1,
          page_size: page_size,
          total_pages: 1,
          has_next: false,
          has_prev: false,
        };
      }

      // Try to parse JSON
      let backendData: BackendResponse;
      try {
        backendData = JSON.parse(responseText);
      } catch (error) {
        console.error('Failed to parse proposals response:', error, 'Response:', responseText);
        throw new Error('Invalid JSON response from server');
      }

      // Backend returns snake_case: total, total_pages, page_size
      return {
        items: backendData.data || [],
        total: backendData.meta?.pagination?.total || 0,
        page: backendData.meta?.pagination?.page || 1,
        page_size: backendData.meta?.pagination?.page_size || 5,
        total_pages: backendData.meta?.pagination?.total_pages || 1,
        has_next: backendData.meta?.pagination?.has_next || false,
        has_prev: backendData.meta?.pagination?.has_prev || false,
      };
    },
  });
};