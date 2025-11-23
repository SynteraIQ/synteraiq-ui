import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export type CapexMetrics = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  onHold: number;
  approvalRate: number;
  avgApprovalTime: number; // in days
  monthlyChange: {
    total: number; // percentage
    pending: number; // absolute count
    approved: number; // percentage
    rejected: number; // percentage
  };
};

export function useCapexMetrics() {
  return useQuery<CapexMetrics>({
    queryKey: ['capex', 'metrics'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    queryFn: async () => {
      const response = await fetchClient('/finance/capex/metrics');

      if (!response.ok) {
        throw new Error(`Failed to fetch metrics: ${response.status}`);
      }

      const data = await response.json();
      return data;
    },
  });
}