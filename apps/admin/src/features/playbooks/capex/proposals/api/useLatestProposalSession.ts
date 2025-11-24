import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

/**
 * Returns the most recent Proposal chat session id for the current user, or null.
 * Use when deep-linking: /finance/capex/proposal/chat?action=resume
 *
 * Backend (suggested):
 *   GET /chat/sessions/latest?scope=proposal
 *   → 200 { "id": "proposal:123e4567-..." }  or 204/200 with null
 */
export function useLatestProposalSession(opts?: {
  enabled?: boolean;
  scope?: 'proposal' | 'aop' | 'approvals';
}) {
  const scope = opts?.scope ?? 'proposal';
  const enabled = opts?.enabled ?? true;

  return useQuery<string | null>({
    queryKey: ['chat', 'latestSession', scope],
    enabled,
    staleTime: 60_000,
    queryFn: async () => {
      const queryParams = new URLSearchParams({
        scope: scope,
      });

      const response = await fetchClient(`/chat/sessions/latest?${queryParams}`);

      // Treat 204/404 as "no session"
      if (response.status === 204 || response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch latest session: ${response.status}`);
      }

      const json = (await response.json()) as { id?: string } | null;
      return json?.id ?? null;
    },
  });
}
