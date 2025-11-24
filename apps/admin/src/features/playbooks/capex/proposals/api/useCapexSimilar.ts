import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export type SimilarProposal = {
  id: string;
  title: string;
  amount: number;
  outcome: 'Approved' | 'Rejected' | 'Approved w/ edits' | 'Pending' | string;
  similarity_score?: number; // 0..1
};

// Mock flag - set to false when backend is ready
const USE_MOCK = true;

// Mock data for development
const MOCK_SIMILAR_PROPOSALS: SimilarProposal[] = [
  {
    id: 'CAP-2024-087',
    title: 'Data Center Infrastructure Upgrade',
    amount: 485000,
    outcome: 'Approved',
    similarity_score: 0.92,
  },
  {
    id: 'CAP-2024-065',
    title: 'Server Modernization Project',
    amount: 520000,
    outcome: 'Approved w/ edits',
    similarity_score: 0.87,
  },
  {
    id: 'CAP-2024-043',
    title: 'Network Infrastructure Refresh',
    amount: 450000,
    outcome: 'Approved',
    similarity_score: 0.85,
  },
  {
    id: 'CAP-2023-198',
    title: 'Cloud Infrastructure Migration',
    amount: 600000,
    outcome: 'Rejected',
    similarity_score: 0.78,
  },
  {
    id: 'CAP-2023-175',
    title: 'IT Infrastructure Consolidation',
    amount: 380000,
    outcome: 'Approved',
    similarity_score: 0.75,
  },
];

export function useCapexSimilar(sessionId?: string, limit = 5) {
  return useQuery<SimilarProposal[]>({
    queryKey: ['capex', 'similar', sessionId, limit],
    enabled: !!sessionId,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      if (!sessionId) return [];

      // Return mock data in development
      if (USE_MOCK) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 700));
        // Return limited results
        return MOCK_SIMILAR_PROPOSALS.slice(0, limit);
      }

      const queryParams = new URLSearchParams({
        session_id: sessionId,
        limit: limit.toString(),
      });

      const response = await fetchClient(`/finance/capex/proposals/similar?${queryParams}`);

      if (!response.ok) {
        // Return empty array on 404 (no similar proposals found)
        if (response.status === 404) {
          return [];
        }
        throw new Error(`Failed to fetch similar proposals: ${response.status}`);
      }

      const data = (await response.json()) as SimilarProposal[] | null;
      return data ?? [];
    },
  });
}
