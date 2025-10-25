/**
 * useFetchBusinessRoles Hook
 * 
 * Fetches list of business roles
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import type { BusinessRole } from '../model/types';

interface UseFetchBusinessRolesOptions {
  enabled?: boolean;
}

export const useFetchBusinessRoles = (options: UseFetchBusinessRolesOptions = {}) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: ['business-roles'],
    queryFn: async () => {
      const response = await fetchClient('/core/business-roles', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch business roles');
      }

      const result = await response.json();
      
      // Handle backend response structure
      if (result.success && Array.isArray(result.data)) {
        return result.data as BusinessRole[];
      } else if (Array.isArray(result.business_roles)) {
        return result.business_roles as BusinessRole[];
      } else if (Array.isArray(result)) {
        return result as BusinessRole[];
      }
      
      return [];
    },
    enabled,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

