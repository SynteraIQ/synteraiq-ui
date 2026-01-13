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

interface EntityHistoryResponse {
  events: AuditEvent[];
  total: number;
  limit: number;
  offset: number;
  entity_type: string;
  entity_id: string;
}

/**
 * Hook to fetch complete audit history for a specific entity
 * @param entityType - Type of entity (e.g., "user", "role", "proposal")
 * @param entityId - UUID of the entity
 * @param limit - Max number of events to fetch
 * @param offset - Pagination offset
 * @returns Query result with entity audit history
 */
export function useFetchEntityHistory(
  entityType: string,
  entityId: string,
  limit: number = 100,
  offset: number = 0
) {
  const { getAccessToken } = useAuth();

  return useQuery({
    queryKey: ['audit', 'entity', entityType, entityId, limit, offset],
    queryFn: async () => {
      const token = await getAccessToken();
      const response = await fetch(
        `${env.API_URL}/core/audit/entity/${entityType}/${entityId}/history?limit=${limit}&offset=${offset}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch entity history: ${response.statusText}`);
      }

      return response.json() as Promise<EntityHistoryResponse>;
    },
    enabled: !!entityType && !!entityId,
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}
