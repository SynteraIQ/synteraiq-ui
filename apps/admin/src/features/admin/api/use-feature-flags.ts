/**
 * Feature Flags API Hooks
 * 
 * React Query hooks for managing feature flags
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type {
  FeatureFlag,
  FeatureFlagUpdate,
  FeatureFlagAuditLog,
  AllFeatureFlags,
  FeatureFlagConfig,
} from '../model/feature-flags-types';

const API_BASE = ''; // Empty because fetchClient already adds /api/v1

// Query Keys
export const featureFlagKeys = {
  all: ['feature-flags'] as const,
  lists: () => [...featureFlagKeys.all, 'list'] as const,
  list: (filters: string) => [...featureFlagKeys.lists(), { filters }] as const,
  details: () => [...featureFlagKeys.all, 'detail'] as const,
  detail: (id: string) => [...featureFlagKeys.details(), id] as const,
  audit: () => [...featureFlagKeys.all, 'audit'] as const,
  config: () => [...featureFlagKeys.all, 'config'] as const,
};

/**
 * Fetch all feature flags (public endpoint - shows current values)
 */
export function useFetchAllFeatureFlags() {
  return useQuery<AllFeatureFlags>({
    queryKey: featureFlagKeys.lists(),
    queryFn: async () => {
      const response = await fetchClient(`${API_BASE}/core/feature-flags`, {
        method: 'GET',
        authRequired: false, // Public endpoint
      });
      return await response.json();
    },
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't keep cached data
  });
}

/**
 * Fetch feature flags configuration with categories
 */
export function useFetchFeatureFlagsConfig() {
  return useQuery<FeatureFlagConfig>({
    queryKey: featureFlagKeys.config(),
    queryFn: async () => {
      const response = await fetchClient(`${API_BASE}/core/feature-flags/config`, {
        method: 'GET',
        authRequired: false, // Public endpoint
      });
      return await response.json();
    },
  });
}

/**
 * Check specific feature flag
 */
export function useFetchFeatureFlag(flagName: string) {
  return useQuery<{ flag_name: string; enabled: boolean }>({
    queryKey: featureFlagKeys.detail(flagName),
    queryFn: async () => {
      const response = await fetchClient(`${API_BASE}/core/feature-flags/check/${flagName}`, {
        method: 'GET',
        authRequired: false, // Public endpoint
      });
      return await response.json();
    },
    enabled: !!flagName,
  });
}

/**
 * Fetch database feature flags (admin only)
 */
export function useFetchDatabaseFeatureFlags(params?: {
  workspace_id?: string;
  account_id?: string;
  include_global?: boolean;
}) {
  return useQuery<FeatureFlag[]>({
    queryKey: [...featureFlagKeys.lists(), 'database', params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params?.workspace_id) queryParams.append('workspace_id', params.workspace_id);
      if (params?.account_id) queryParams.append('account_id', params.account_id);
      if (params?.include_global !== undefined) {
        queryParams.append('include_global', String(params.include_global));
      }

      const response = await fetchClient(
        `${API_BASE}/admin/feature-flags?${queryParams.toString()}`,
        {
          method: 'GET',
          authRequired: true, // Admin endpoint requires auth
        }
      );
      return await response.json();
    },
  });
}

/**
 * Fetch audit log
 */
export function useFetchFeatureFlagAuditLog(params?: {
  flag_name?: string;
  workspace_id?: string;
  account_id?: string;
  limit?: number;
}) {
  return useQuery<FeatureFlagAuditLog[]>({
    queryKey: [...featureFlagKeys.audit(), params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (params?.flag_name) queryParams.append('flag_name', params.flag_name);
      if (params?.workspace_id) queryParams.append('workspace_id', params.workspace_id);
      if (params?.account_id) queryParams.append('account_id', params.account_id);
      if (params?.limit) queryParams.append('limit', String(params.limit));

      const response = await fetchClient(
        `${API_BASE}/admin/feature-flags/audit-log?${queryParams.toString()}`,
        {
          method: 'GET',
          authRequired: true, // Admin endpoint requires auth
        }
      );
      return await response.json();
    },
  });
}

/**
 * Create or update feature flag (admin only)
 */
export function useUpdateFeatureFlag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FeatureFlagUpdate) => {
      const response = await fetchClient(`${API_BASE}/admin/feature-flags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        authRequired: true, // Admin endpoint requires auth
      });
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate all feature flag queries
      queryClient.invalidateQueries({ queryKey: featureFlagKeys.all });
    },
  });
}

/**
 * Delete feature flag override (admin only)
 */
export function useDeleteFeatureFlag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      flag_name: string;
      workspace_id?: string;
      account_id?: string;
      reason?: string;
    }) => {
      const queryParams = new URLSearchParams();
      if (params.workspace_id) queryParams.append('workspace_id', params.workspace_id);
      if (params.account_id) queryParams.append('account_id', params.account_id);
      if (params.reason) queryParams.append('reason', params.reason);

      await fetchClient(
        `${API_BASE}/admin/feature-flags/${params.flag_name}?${queryParams.toString()}`,
        {
          method: 'DELETE',
          authRequired: true, // Admin endpoint requires auth
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: featureFlagKeys.all });
    },
  });
}

/**
 * Invalidate feature flags cache (admin only)
 */
export function useInvalidateFeatureFlagsCache() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (flagName?: string) => {
      const queryParams = new URLSearchParams();
      if (flagName) queryParams.append('flag_name', flagName);

      const response = await fetchClient(
        `${API_BASE}/admin/feature-flags/cache/invalidate?${queryParams.toString()}`,
        {
          method: 'POST',
          authRequired: true, // Admin endpoint requires auth
        }
      );
      return await response.json();
    },
    onSuccess: () => {
      // Also invalidate local React Query cache
      queryClient.invalidateQueries({ queryKey: featureFlagKeys.all });
    },
  });
}

