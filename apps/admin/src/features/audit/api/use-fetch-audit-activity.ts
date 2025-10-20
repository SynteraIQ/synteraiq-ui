import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/providers/AuthContext';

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

interface AuditActivityParams {
  start_time?: string;
  end_time?: string;
  event_types?: string[];
  entity_types?: string[];
  limit?: number;
  offset?: number;
}

interface AuditActivityResponse {
  events: AuditEvent[];
  count: number;
  limit: number;
  offset: number;
  filters: {
    start_time: string | null;
    end_time: string | null;
    event_types: string[] | null;
    entity_types: string[] | null;
  };
}

/**
 * Hook to fetch account audit activity
 * @param params - Query parameters for filtering
 * @returns Query result with audit events
 */
export function useFetchAuditActivity(params?: AuditActivityParams) {
  const { getAccessToken } = useAuth();

  return useQuery({
    queryKey: ['audit', 'activity', params],
    queryFn: async () => {
      const token = await getAccessToken();
      const queryParams = new URLSearchParams();

      if (params?.start_time) queryParams.append('start_time', params.start_time);
      if (params?.end_time) queryParams.append('end_time', params.end_time);
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.offset) queryParams.append('offset', params.offset.toString());
      if (params?.event_types) {
        params.event_types.forEach(type => queryParams.append('event_types', type));
      }
      if (params?.entity_types) {
        params.entity_types.forEach(type => queryParams.append('entity_types', type));
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/core/audit/account/activity?${queryParams}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch audit activity: ${response.statusText}`);
      }

      return response.json() as Promise<AuditActivityResponse>;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}
