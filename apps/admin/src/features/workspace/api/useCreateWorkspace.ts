import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

interface CreateWorkspacePayload {
  name: string;
  slug: string;
  description?: string;
  domain: string;
  environment: string;
  max_users: number;
  settings?: {
    features?: {
      chat_enabled?: boolean;
      analytics_enabled?: boolean;
      api_access?: boolean;
    };
    iq_modules?: string[];
  };
}

interface WorkspaceResponse {
  id: string;
  name: string;
  slug: string;
  description?: string;
  domain: string;
  environment: string;
  max_users: number;
  created_at: string;
  updated_at: string;
  settings: any;
}

/**
 * Hook to create a new workspace
 */
export const useCreateWorkspace = () => {
  const queryClient = useQueryClient();

  return useMutation<WorkspaceResponse, Error, CreateWorkspacePayload>({
    mutationFn: async (payload) => {
      const response = await fetchClient('/core/workspaces', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create workspace');
      }
      
      const result = await response.json();
      return result.data || result;
    },
    onSuccess: () => {
      // Invalidate workspace-related queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      queryClient.invalidateQueries({ queryKey: ['workspace-count'] });
      queryClient.invalidateQueries({ queryKey: ['has-workspaces'] });
    },
  });
};