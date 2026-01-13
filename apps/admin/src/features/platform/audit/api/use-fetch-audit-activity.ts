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

interface AuditActivityParams {
  start_time?: string;
  end_time?: string;
  event_types?: string[];
  entity_types?: string[];
  actions?: string[];
  actor_id?: string;
  system_only?: boolean;
  page?: number;
  page_size?: number;
  // Legacy params
  limit?: number;
  offset?: number;
}

interface AuditActivityResponse {
  events: AuditEvent[];
  count: number;
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
  // Legacy fields
  limit: number;
  offset: number;
  filters: {
    start_time: string | null;
    end_time: string | null;
    event_types: string[] | null;
    entity_types: string[] | null;
    actions: string[] | null;
    actor_id: string | null;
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
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.offset) queryParams.append('offset', params.offset.toString());
      if (params?.actor_id) queryParams.append('actor_id', params.actor_id);
      if (params?.system_only) queryParams.append('system_only', 'true');
      if (params?.event_types) {
        params.event_types.forEach(type => queryParams.append('event_types', type));
      }
      if (params?.entity_types) {
        params.entity_types.forEach(type => queryParams.append('entity_types', type));
      }
      if (params?.actions) {
        params.actions.forEach(action => queryParams.append('actions', action));
      }

      const response = await fetch(
        `${env.API_URL}/core/audit/account/activity?${queryParams}`,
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
