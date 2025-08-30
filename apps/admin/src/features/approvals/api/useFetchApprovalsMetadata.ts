import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
// Import types from centralized location
import type { ApprovalsMetadata } from '@/src/types/api/approvals';

export const useFetchApprovalsMetadata = () => {
  return useQuery<ApprovalsMetadata>({
    queryKey: ['approvals', 'metadata'],
    queryFn: async () => {
      // Real API call
      const response = await fetchClient('/finance/capex/approvals/metadata', {
        timeout: 20000,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch approvals metadata');
      }
      
      const data = await response.json();
      return data;
    },
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
    gcTime: 10 * 60 * 1000,   // Keep in cache for 10 minutes
  });
};