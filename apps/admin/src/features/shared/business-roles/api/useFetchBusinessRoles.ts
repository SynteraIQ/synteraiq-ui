/**
 * useFetchBusinessRoles Hook
 * 
 * Fetches list of business roles
 */

import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { BusinessRole } from '../model/types';

interface UseFetchBusinessRolesOptions {
  enabled?: boolean;
}

export const useFetchBusinessRoles = (options: UseFetchBusinessRolesOptions = {}) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: ['business-roles'],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', '1');
      params.append('page_size', '100');

      const response = await fetchClient(`/core/business-roles?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch business roles');
      }

      const result = await response.json();
      
      // Handle paginated response structure
      if (result.success && result.data?.items) {
        return result.data.items as BusinessRole[];
      } else if (result.success && Array.isArray(result.data)) {
        // Fallback for old response format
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

