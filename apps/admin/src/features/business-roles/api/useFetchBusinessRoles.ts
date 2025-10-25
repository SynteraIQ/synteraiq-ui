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

      const data: { business_roles: BusinessRole[] } = await response.json();
      return data.business_roles || [];
    },
    enabled,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};

