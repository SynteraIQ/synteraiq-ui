import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { env } from "@/src/features/platform/common/config/env";

interface AuditEvent {
  id: string;
  event_type: string;
  entity_type: string;
  entity_id: string;
  account_id: string;
  actor_id: string | null;
  payload: Record<string, any>;
  metadata: Record<string, any>;
  timestamp: string;
  stream_id: string;
}

interface AuditStatsResponse {
  total_events: number;
  period_days: number;
  by_event_type: Record<string, number>;
  by_entity_type: Record<string, number>;
  active_users_count: number;
  active_users: string[];
  recent_events: AuditEvent[];
}

/**
 * Hook to fetch audit statistics for dashboard
 * @param days - Number of days to include in stats (default 7)
 * @returns Query result with audit statistics
 */
export function useFetchAuditStats(days: number = 7) {
  const { getAccessToken } = useAuth();

  return useQuery({
    queryKey: ['audit', 'stats', days],
    queryFn: async () => {
      const token = await getAccessToken();
      const response = await fetch(
        `${env.API_URL}/core/audit/stats?days=${days}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch audit stats: ${response.statusText}`);
      }

      return response.json() as Promise<AuditStatsResponse>;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}
