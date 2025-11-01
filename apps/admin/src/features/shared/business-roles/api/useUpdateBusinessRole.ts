/**
 * useUpdateBusinessRole Hook
 * 
 * Mutation to update a business role
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import type { UpdateBusinessRoleInput, BusinessRole } from '../model/types';

export const useUpdateBusinessRole = (roleId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateBusinessRoleInput) => {
      const response = await fetchClient(`/core/business-roles/${roleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to update business role');
      }

      const result: { business_role: BusinessRole } = await response.json();
      return result.business_role;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-roles'] });
    },
  });
};

