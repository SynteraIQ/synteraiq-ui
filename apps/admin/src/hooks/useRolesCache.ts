/**
 * Centralized Roles Cache Hook
 * 
 * Single source of truth for all role data across the app.
 * Ensures consistent data and automatic refresh after mutations.
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '@/src/features/auth/api/compliance-iq-client';
import { useAuth } from '@/src/providers/AuthContext';

// Role cache query key - shared across the entire app
export const ROLES_CACHE_KEY = ['app', 'roles', 'all'] as const;

interface Role {
  id: string;
  name: string;
  description?: string;
  permissions?: any[];
  [key: string]: any;
}

interface UseRolesCacheResult {
  roles: Role[];
  rolesById: Map<string, Role>;
  rolesByName: Map<string, Role>;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  invalidate: () => void;
  getRoleById: (id: string) => Role | undefined;
  getRoleByName: (name: string) => Role | undefined;
}

/**
 * Centralized roles cache hook
 * 
 * Features:
 * - Fetches all roles once
 * - Creates indexed maps for fast lookup by ID or name
 * - Automatic refetch on invalidation
 * - Shared across entire app
 * 
 * Usage:
 *   const { roles, getRoleById } = useRolesCache();
 *   const role = getRoleById('role-id');
 */
export function useRolesCache(): UseRolesCacheResult {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const client = getComplianceIQClient();

  // Fetch all roles (no pagination)
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ROLES_CACHE_KEY,
    queryFn: async () => {
      const response = await client.roles.list({
        page: 1,
        page_size: 1000 // Get all roles
      });
      return response.data || [];
    },
    enabled: !!user?.account_id,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  const roles = data || [];

  // Create indexed maps for fast lookup
  const rolesById = new Map<string, Role>();
  const rolesByName = new Map<string, Role>();
  
  roles.forEach((role: Role) => {
    rolesById.set(role.id, role);
    rolesByName.set(role.name, role);
  });

  // Helper to invalidate the cache
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ROLES_CACHE_KEY });
  };

  // Helper functions for lookup
  const getRoleById = (id: string) => rolesById.get(id);
  const getRoleByName = (name: string) => rolesByName.get(name);

  return {
    roles,
    rolesById,
    rolesByName,
    isLoading,
    error: error as Error | null,
    refetch,
    invalidate,
    getRoleById,
    getRoleByName,
  };
}

/**
 * Hook to invalidate roles cache from anywhere
 * Use this in mutations to trigger cache refresh
 */
export function useInvalidateRolesCache() {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: ROLES_CACHE_KEY });
    // Also invalidate the old keys for backward compatibility
    queryClient.invalidateQueries({ queryKey: ['roles'] });
  };
}

