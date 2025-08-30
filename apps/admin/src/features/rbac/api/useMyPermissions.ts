import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { useAuth } from '@/src/providers/AuthContext';

export interface UserPermission {
  permission_key: string;
  module: string;
  action: string;
  description?: string;
}

/**
 * Hook to fetch current user's permissions
 * GET /api/v1/rbac/my-permissions
 */
export const useMyPermissions = () => {
  const { user } = useAuth();
  
  return useQuery<UserPermission[]>({
    queryKey: ['rbac', 'my-permissions'],
    queryFn: async () => {
      const response = await fetchClient('/rbac/my-permissions', {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch permissions: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle response structure
      if (data.permissions && Array.isArray(data.permissions)) {
        return data.permissions;
      }
      
      if (Array.isArray(data)) {
        return data;
      }
      
      return [];
    },
    enabled: !!user, // Only fetch when user is authenticated
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

/**
 * Hook to check if user has a specific permission from the cached list
 */
export const useHasPermission = (permissionKey: string) => {
  const { data: permissions = [], isLoading } = useMyPermissions();
  
  return {
    hasPermission: permissions.some(p => p.permission_key === permissionKey),
    isLoading,
    permissions
  };
};