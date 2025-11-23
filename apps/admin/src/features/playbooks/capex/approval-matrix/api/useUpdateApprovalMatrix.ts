/**
 * useUpdateApprovalMatrix Hook
 *
 * React Query hook to update an approval matrix
 * Uses slug-based routing
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalMatrix, ApprovalMatrixUpdateRequest } from '../model/types';

interface UpdateApprovalMatrixParams {
  playbookSlug: string;
  workspaceSlug?: string;
  id: string;
  data: ApprovalMatrixUpdateRequest;
}

export const useUpdateApprovalMatrix = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ playbookSlug, workspaceSlug, id, data }: UpdateApprovalMatrixParams) => {
      // Build path-based URL: /playbooks/{playbook_slug}/approval-matrices/{id}
      const searchParams = new URLSearchParams();
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      const url = `/playbooks/${playbookSlug}/approval-matrices/${id}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetchClient(url, {
        method: 'PUT',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to update approval matrix');
      }

      const result = await response.json();
      return { data: result.data as ApprovalMatrix, playbookSlug, workspaceSlug };
    },
    onSuccess: ({ playbookSlug, workspaceSlug }) => {
      // More targeted invalidation - only invalidate queries for this specific playbook/workspace
      queryClient.invalidateQueries({
        queryKey: ['approval-matrices', playbookSlug, workspaceSlug],
        exact: false
      });
      toast.success('Approval matrix updated successfully');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to update approval matrix';
      if (error?.status === 404) {
        toast.error('Approval matrix not found');
      } else {
        toast.error(message);
      }
    },
  });
};

