/**
 * useDeleteApprovalMatrix Hook
 *
 * React Query hook to delete an approval matrix
 * Uses slug-based routing
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';

interface DeleteApprovalMatrixParams {
  playbookSlug: string;
  workspaceSlug?: string;
  id: string;
}

export const useDeleteApprovalMatrix = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ playbookSlug, workspaceSlug, id }: DeleteApprovalMatrixParams) => {
      // Build path-based URL: /playbooks/{playbook_slug}/approval-matrices/{id}
      const searchParams = new URLSearchParams();
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      const url = `/playbooks/${playbookSlug}/approval-matrices/${id}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetchClient(url, {
        method: 'DELETE',
      });

      if (!response.ok) {
        let message = 'Failed to delete approval matrix';
        try {
          const payload = await response.json();
          message = payload?.detail || payload?.message || message;
        } catch {
          // ignore JSON parse errors
        }
        throw new Error(message);
      }

      return { playbookSlug, workspaceSlug };
    },
    onSuccess: ({ playbookSlug, workspaceSlug }) => {
      // More targeted invalidation - only invalidate queries for this specific playbook/workspace
      queryClient.invalidateQueries({
        queryKey: ['approval-matrices', playbookSlug, workspaceSlug],
        exact: false
      });
      toast.success('Approval matrix deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to delete approval matrix');
    },
  });
};

