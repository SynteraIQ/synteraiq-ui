import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { AopProject } from '@/types/aop';

interface UseFetchAOPProjectsOptions {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
  enabled?: boolean;
}

export const useFetchAOPProjects = (options: UseFetchAOPProjectsOptions) => {
  const { playbookSlug, workspaceSlug, enabled = true } = options;

  return useQuery<AopProject[]>({
    queryKey: ['aop-projects', playbookSlug, workspaceSlug],
    enabled,
    queryFn: async () => {
      console.log('Fetching AOP projects...');

      // Build path-based URL: /playbooks/{playbook_slug}/aop/projects
      const searchParams = new URLSearchParams();
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      const url = `/playbooks/${playbookSlug}/aop/projects${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetchClient(url, {
        timeout: 25000, // 25 second timeout for AOP projects
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch AOP projects:', response.status, errorText);
        throw new Error(`Failed to fetch AOP projects: ${response.status}`);
      }

      const data = await response.json();
      console.log('AOP projects response:', data);

      // Handle different response structures
      // Backend returns response in format: {success: true, data: Array, message: string}
      if (data.data && Array.isArray(data.data)) {
        return data.data;
      }
      
      // Handle direct array response
      if (Array.isArray(data)) {
        return data;
      }
      
      // Handle paginated response with items
      if (data.items && Array.isArray(data.items)) {
        return data.items;
      }
      
      // Handle wrapped response with projects key
      if (data.success && data.projects?.length) {
        return data.projects;
      }

      return [];
    },
    retry: (failureCount, error) => {
      // Don't retry on timeout or client errors (4xx)
      if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('4')) {
          console.warn('Not retrying AOP projects fetch due to timeout or client error:', error.message);
          return false;
        }
      }
      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000), // Exponential backoff
    staleTime: 60 * 1000, // Consider data stale after 1 minute
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
    refetchOnReconnect: true, // Refetch when network reconnects
    refetchInterval: false, // Disable automatic polling
  });
};

