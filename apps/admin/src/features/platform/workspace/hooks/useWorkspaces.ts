import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseListResponse, PaginatedListResponse } from '@/src/features/platform/common/utils/api-response-parser';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  domain_id: string;
  domain_name: string;
  account_id: string;
  created_at: string;
  created_by?: string;
  description?: string;
  is_active: boolean;
  is_default: boolean;
  settings?: any;
  member_count?: number;
  updated_at?: string;
}

interface FetchWorkspacesParams {
  page?: number;
  page_size?: number;
  search?: string;
  is_active?: boolean;
  domain_id?: string;
}

// Use standardized response type
type WorkspacesResponse = PaginatedListResponse<Workspace>;

/**
 * Hook to fetch user's workspaces with pagination
 */
export function useWorkspaces(params?: FetchWorkspacesParams) {
  const { 
    page = 1, 
    page_size = 15, 
    search,
    is_active,
    domain_id
  } = params || {};

  return useQuery<WorkspacesResponse>({
    queryKey: ['workspaces', page, page_size, search, is_active, domain_id],
    queryFn: async (): Promise<WorkspacesResponse> => {
      const searchParams = new URLSearchParams();
      
      // Add pagination
      searchParams.set('page', page.toString());
      searchParams.set('page_size', page_size.toString());
      
      // Add filters
      if (search) searchParams.set('search', search);
      if (is_active !== undefined) searchParams.set('is_active', is_active.toString());
      if (domain_id) searchParams.set('domain_id', domain_id);
      
      // Add sorting
      searchParams.set('sort_by', 'created_at');
      searchParams.set('sort_order', 'desc');

      const url = `/core/workspaces?${searchParams.toString()}`;
      const response = await fetchClient(url, {
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch workspaces');
      }
      
      const result = await response.json();

      // Use standardized parser
      return parseListResponse<Workspace>(result, page, page_size);
    },
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to check if user has any workspaces
 */
export function useHasWorkspaces() {
  const { data, isLoading, error } = useWorkspaces({ page: 1, page_size: 1 });
  
  return {
    hasWorkspaces: (data?.total ?? 0) > 0,
    workspaceCount: data?.total ?? 0,
    isLoading,
    error
  };
}