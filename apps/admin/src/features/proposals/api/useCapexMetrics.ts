import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { CapexMetrics, mockCapexMetrics } from '../model/mocks';

// Mock flag - set to false when backend is ready
const USE_MOCK = true;

export function useCapexMetrics() {
  return useQuery<CapexMetrics>({
    queryKey: ['capex', 'metrics'],
    staleTime: 5 * 60 * 1000, // 5 minutes
    queryFn: async () => {
      // Return mock data in development
      if (USE_MOCK) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        return mockCapexMetrics;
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