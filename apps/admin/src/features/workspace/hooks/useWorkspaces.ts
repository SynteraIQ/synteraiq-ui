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
      // For now, return mock data since backend isn't ready
      // TODO: Replace with actual API call when backend is ready
      if (process.env.NEXT_PUBLIC_USE_MOCK_DATA !== 'false') {
        return {
          workspaces: [],
          has_workspaces: false,
          count: 0
        };
      }

      const response = await fetchClient('/api/v1/workspaces', {
        method: 'GET',
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch workspaces: ${response.status}`);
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