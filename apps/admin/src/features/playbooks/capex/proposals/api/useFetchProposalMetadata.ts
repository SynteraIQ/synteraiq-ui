import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useQuery } from '@tanstack/react-query';

export interface ProposalMetadata {
  departments: Array<{
    code?: string;
    name?: string;
    count?: number;
  }>;
  statuses: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  priorities: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  categories: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  cross_util_types: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  amount_range: {
    min: number;
    max: number;
  };
  time_ranges: Array<any>;
  summary: {
    total_proposals: number;
    total_amount: number;
    avg_amount: number;
    proposals_by_status: Record<string, number>;
  };
}

interface FetchProposalMetadataParams {
  playbookSlug: string;  // Required for path-based routing
  workspaceSlug?: string;  // Optional workspace scoping
}

export const useFetchProposalMetadata = (params: FetchProposalMetadataParams) => {
  const { playbookSlug, workspaceSlug } = params;

  return useQuery<ProposalMetadata>({
    queryKey: ['proposal', 'metadata', playbookSlug, workspaceSlug],
    queryFn: async () => {
      // Build path-based URL: /playbooks/{playbook_slug}/proposals/metadata
      const searchParams = new URLSearchParams();
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      const url = `/playbooks/${playbookSlug}/proposals/metadata${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetchClient(url);

      if (!response.ok) {
        throw new Error('Failed to fetch proposal metadata');
      }

      const result = await response.json();
      // Extract data field from response: { success: true, data: {...}, message: "..." }
      return result.data || result;
    },
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 10 * 60 * 1000,   // Keep in cache for 10 minutes
  });
};

