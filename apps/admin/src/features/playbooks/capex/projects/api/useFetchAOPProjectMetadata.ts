import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import type { AOPProjectMetadata } from '@/src/features/playbooks/capex/projects/model/types';

interface FetchAOPProjectMetadataParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
}

export const useFetchAOPProjectMetadata = (params: FetchAOPProjectMetadataParams) => {
  const { playbookSlug, workspaceSlug } = params;

  return useQuery<AOPProjectMetadata>({
    queryKey: ['project', 'metadata', playbookSlug, workspaceSlug],
    queryFn: async () => {
      // Build path-based URL: /playbooks/{playbook_slug}/aop/metadata
      const searchParams = new URLSearchParams();
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      const url = `/playbooks/${playbookSlug}/aop/metadata${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch project metadata');
      }

      const result = await response.json();
      // Extract data field from response: { success: true, data: {...}, message: "..." }
      return result.data || result;
    },
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 10 * 60 * 1000,   // Keep in cache for 10 minutes
  });
};