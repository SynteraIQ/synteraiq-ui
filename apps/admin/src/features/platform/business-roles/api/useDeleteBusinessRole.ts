/**
 * useDeleteBusinessRole Hook
 *
 * Mutation to delete a business role
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export const useDeleteBusinessRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (businessRoleId: string) => {
      const response = await fetchClient(`/core/business-roles/${businessRoleId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete business role');
      }

      return businessRoleId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-roles'] });
    },
  });
};
