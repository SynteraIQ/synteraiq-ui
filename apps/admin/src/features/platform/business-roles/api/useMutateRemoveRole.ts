/**
 * Hook to remove a user from a business role
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';

interface RemoveRoleRequest {
  roleMapId: string;
  businessRoleId: string;
}

export const useMutateRemoveRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roleMapId }: RemoveRoleRequest) => {
      const response = await fetchClient(
        `/core/role-maps/${roleMapId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to remove role' }));
        throw new Error(error.detail);
      }

      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['role-maps', variables.businessRoleId] });
      queryClient.invalidateQueries({ queryKey: ['business-roles'] });
      toast.success('User removed from role successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to remove user from role');
    },
  });
};

