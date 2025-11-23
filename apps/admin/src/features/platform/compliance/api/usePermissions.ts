import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { GetPermissionsResponse } from '../model/types';

// Fetch all permissions
export const usePermissions = () => {
  return useQuery({
    queryKey: ['compliance', 'permissions'],
    queryFn: async (): Promise<GetPermissionsResponse> => {
      const response = await fetchClient('/core/compliance/permissions', {
        authRequired: true,
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch permissions');
      }
      
      return response.json();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - permissions are mostly static
  });
};