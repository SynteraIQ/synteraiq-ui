import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface Workspace {
  id: string;
  name: string;
  domain_id: string;
  domain_name: string;
  created_at: string;
  is_active: boolean;
}

interface WorkspacesResponse {
  workspaces: Workspace[];
  has_workspaces: boolean;
  count: number;
}

/**
 * Hook to fetch user's workspaces
 */
export function useWorkspaces() {
  return useQuery<WorkspacesResponse>({
    queryKey: ['workspaces'],
    queryFn: async (): Promise<WorkspacesResponse> => {
      // Use real API endpoint
      const response = await fetchClient('/core/workspaces/list', {
        method: 'GET',
        authRequired: true,
      });
      
      if (!response.ok) {
        // If no workspaces or error, return empty state
        return {
          workspaces: [],
          has_workspaces: false,
          count: 0
        };
      }
      
      const data = await response.json();
      return data as WorkspacesResponse;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook to check if user has any workspaces
 */
export function useHasWorkspaces() {
  const { data, isLoading, error } = useWorkspaces();
  
  return {
    hasWorkspaces: data?.has_workspaces ?? false,
    workspaceCount: data?.count ?? 0,
    isLoading,
    error
  };
}