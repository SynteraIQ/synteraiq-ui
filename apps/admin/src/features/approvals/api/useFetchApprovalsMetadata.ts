import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';

export interface ApprovalStatus {
  value: string;
  label: string;
  count: number;
}

export interface TimeRange {
  value: string;
  label: string;
}

export interface ApprovalsMetadata {
  departments: string[];
  statuses: ApprovalStatus[];
  stages: string[];
  time_ranges: TimeRange[];
  summary: {
    total_approvals: number;
    total_requested: number;
    total_available: number;
    avg_days_pending: number;
  };
}

export const useFetchApprovalsMetadata = () => {
  return useQuery<ApprovalsMetadata>({
    queryKey: ['approvals', 'metadata'],
    queryFn: async () => {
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