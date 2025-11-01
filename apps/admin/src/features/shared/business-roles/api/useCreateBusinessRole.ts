/**
 * useCreateBusinessRole Hook
 * 
 * Mutation to create a new business role
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { CreateBusinessRoleInput, BusinessRole } from '../model/types';

export const useCreateBusinessRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateBusinessRoleInput) => {
      const response = await fetchClient('/core/business-roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create business role');
      }

      const result: { business_role: BusinessRole } = await response.json();
      return result.business_role;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-roles'] });
    },
  });
};

