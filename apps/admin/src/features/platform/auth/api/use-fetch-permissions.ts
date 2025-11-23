import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import type {
  PermissionGroup,
  PermissionsResponse,
  TransformedPermissions
} from '@/src/features/platform/auth/model/permission-types';

/**
 * Hook to fetch permissions catalog from backend
 */
export const useFetchPermissions = (includeDescriptions = true, includeDependencies = true) => {
  return useQuery<PermissionsResponse>({
    queryKey: ['permissions', { includeDescriptions, includeDependencies }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (includeDescriptions) {
        params.append('include_descriptions', 'true');
      }
      if (includeDependencies) {
        params.append('include_dependencies', 'true');
      }

      const response = await fetchClient(
        `/core/permissions/catalog${params.toString() ? `?${params.toString()}` : ''}`
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Failed to fetch permissions');
      }

      return response.json();
    },
    staleTime: 60 * 60 * 1000, // Cache for 1 hour
    gcTime: 60 * 60 * 1000, // Keep in cache for 1 hour
  });
};

/**
 * Helper function to transform permission groups for RoleForm
 */
export const transformPermissionsForRoleForm = (permissionGroups: PermissionGroup[]): TransformedPermissions => {
  const transformed: TransformedPermissions = {};

  permissionGroups.forEach(group => {
    transformed[group.group] = group.permissions.map(permission => ({
      id: permission.id,
      label: permission.name,
      description: permission.description,
      riskLevel: permission.risk_level
    }));
  });

  return transformed;
};