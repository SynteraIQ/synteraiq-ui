import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { env } from '@/src/features/platform/common/config/env';

export interface EntityVersion {
  version_id: string;
  version_number: number;
  performed_at: string | null;
  performed_by: string | null;
  action: string;
}

export interface EntityVersionsResponse {
  entity_type: string;
  entity_id: string;
  versions: EntityVersion[];
  total: number;
}

/**
 * Hook to fetch version history for a specific entity (from entity audit tables).
 * Requires audit.read. Entity types: capex_proposal, aop_project, user, role.
 */
export function useFetchEntityVersions(
  entityType: string,
  entityId: string,
  limit: number = 100,
  offset: number = 0
) {
  const { getAccessToken } = useAuth();

  return useQuery({
    queryKey: ['audit', 'entity-versions', entityType, entityId, limit, offset],
    queryFn: async () => {
      const token = await getAccessToken();
      const params = new URLSearchParams();
      params.set('limit', String(limit));
      params.set('offset', String(offset));
      const response = await fetch(
        `${env.API_URL}/core/audit/entity/${encodeURIComponent(entityType)}/${encodeURIComponent(entityId)}/versions?${params}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed to fetch versions: ${response.statusText}`);
      }

      const json = await response.json();
      return (json?.data ?? json) as EntityVersionsResponse;
    },
    enabled: !!entityType && !!entityId,
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
