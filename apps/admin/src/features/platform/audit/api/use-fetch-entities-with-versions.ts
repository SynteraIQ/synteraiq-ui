import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { env } from '@/src/features/platform/common/config/env';

export interface EntityWithVersionsItem {
  entity_id: string;
  display_name: string;
  version_count: number;
  latest_version_id: string;
  latest_performed_at: string | null;
  latest_performed_by: string | null;
  latest_action: string;
}

export interface EntitiesWithVersionsResponse {
  entity_type: string;
  items: EntityWithVersionsItem[];
  total: number;
}

/**
 * Fetch list of entities that have version history (one row per entity with latest version).
 * For list-by-entity-type UX. Requires audit.read.
 */
export function useFetchEntitiesWithVersions(
  entityType: string,
  limit: number = 50,
  offset: number = 0
) {
  const { getAccessToken } = useAuth();

  return useQuery({
    queryKey: ['audit', 'entities-with-versions', entityType, limit, offset],
    queryFn: async () => {
      const token = await getAccessToken();
      const params = new URLSearchParams();
      params.set('limit', String(limit));
      params.set('offset', String(offset));
      const response = await fetch(
        `${env.API_URL}/core/audit/entity/${encodeURIComponent(entityType)}/entities-with-versions?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed to fetch entities with versions: ${response.statusText}`);
      }

      const json = await response.json();
      return (json?.data ?? json) as EntitiesWithVersionsResponse;
    },
    enabled: !!entityType,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
