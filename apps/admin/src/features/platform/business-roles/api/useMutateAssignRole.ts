/**
 * Hook to assign a user to a business role
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import type { RoleMapAssignRequest } from '../model/role-map-types';

export const useMutateAssignRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: RoleMapAssignRequest) => {
      const response = await fetchClient(
        `/core/role-maps`,
        {
          method: 'POST',
          body: JSON.stringify(request),
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to assign role' }));
        throw new Error(error.detail);
      }

      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['role-maps', variables.business_role_id] });
      queryClient.invalidateQueries({ queryKey: ['business-roles'] });
      toast.success('User assigned to role successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to assign user to role');
    },
  });
};

