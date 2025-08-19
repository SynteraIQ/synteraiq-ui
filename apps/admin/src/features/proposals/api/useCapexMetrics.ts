import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';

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

// Mock flag - set to false when backend is ready
const USE_MOCK = true;

// Mock data for development
const MOCK_METRICS: CapexMetrics = {
  total: 156,
  pending: 23,
  approved: 98,
  rejected: 18,
  onHold: 17,
  approvalRate: 63,
  avgApprovalTime: 12,
  monthlyChange: {
    total: 12, // +12%
    pending: 5, // +5 new
    approved: 63, // approval rate
    rejected: -8, // -8%
  }
};

export function useCapexMetrics() {
  return useQuery<CapexMetrics>({
    queryKey: ['capex', 'metrics'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    queryFn: async () => {
      // Return mock data in development
      if (USE_MOCK) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        return MOCK_METRICS;
      }

      const response = await fetchClient('/finance/capex/metrics');

      if (!response.ok) {
        throw new Error(`Failed to fetch metrics: ${response.status}`);
      }

      const data = await response.json();
      return data;
    },
  });
}