import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/utils/api';

export type ChatTurn = {
  id?: string;
  role: 'assistant' | 'user';
  content: string;
  ts?: string; // ISO timestamp if backend provides it
};

// Mock flag - set to false when backend is ready
const USE_MOCK = true;

// Mock data for development
const MOCK_HISTORY: ChatTurn[] = [
  {
    id: '1',
    role: 'user',
    content: 'Create a CapEx proposal',
    ts: new Date(Date.now() - 5 * 60000).toISOString(),
  },
  {
    id: '2',
    role: 'assistant',
    content: 'Welcome! I\'ll help you create a CapEx proposal. Is this for a budgeted or unbudgeted project?',
    ts: new Date(Date.now() - 4 * 60000).toISOString(),
  },
  {
    id: '3',
    role: 'user',
    content: 'budgeted',
    ts: new Date(Date.now() - 3 * 60000).toISOString(),
  },
  {
    id: '4',
    role: 'assistant',
    content: 'Great! Please select from your budgeted projects.',
    ts: new Date(Date.now() - 2 * 60000).toISOString(),
  },
  {
    id: '5',
    role: 'user',
    content: 'Infrastructure Modernization - $500K',
    ts: new Date(Date.now() - 1 * 60000).toISOString(),
  },
  {
    id: '6',
    role: 'assistant',
    content: 'Perfect! Now I need some supporting documents. Please upload your business case and any vendor quotes.',
    ts: new Date(Date.now() - 30000).toISOString(),
  },
];

export function useCapexHistory(sessionId?: string) {
  return useQuery<ChatTurn[]>({
    queryKey: ['capex', 'history', sessionId],
    enabled: !!sessionId,
    staleTime: 60 * 1000,
    queryFn: async () => {
      if (!sessionId) return [];
      
      // Return mock data in development
      if (USE_MOCK) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        return MOCK_HISTORY;
      }
      
      const queryParams = new URLSearchParams({
        session_id: sessionId,
      });

      const response = await fetchClient(`/chat/history?${queryParams}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch chat history: ${response.status}`);
      }

      const data = (await response.json()) as ChatTurn[] | null;
      return data ?? [];
    },
  });
}
