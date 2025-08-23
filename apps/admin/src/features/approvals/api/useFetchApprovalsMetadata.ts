import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
// Import types from centralized location
import type { ApprovalsMetadata } from '@/src/types/api/approvals';
import { mockApprovalsMetadata } from './mockApprovalsData';

// Feature flag to use mock data
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true' || true; // Set to true for now

export const useFetchApprovalsMetadata = () => {
  return useQuery<ApprovalsMetadata>({
    queryKey: ['approvals', 'metadata'],
    queryFn: async () => {
      // Use mock data if flag is set
      if (USE_MOCK_DATA) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        return mockApprovalsMetadata;
      }
      
      // Real API call
      const response = await fetchClient('/approvals/metadata');
      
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