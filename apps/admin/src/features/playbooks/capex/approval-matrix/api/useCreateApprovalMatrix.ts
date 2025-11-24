/**
 * useCreateApprovalMatrix Hook
 *
 * React Query hook to create a new approval matrix
 * Uses slug-based routing
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { toast } from 'sonner';
import type { ApprovalMatrix, ApprovalMatrixCreateRequest } from '../model/types';

interface CreateApprovalMatrixParams {
  playbookSlug: string;
  workspaceSlug?: string;
  data: ApprovalMatrixCreateRequest;
}

export const useCreateApprovalMatrix = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ playbookSlug, workspaceSlug, data }: CreateApprovalMatrixParams) => {
      // Build path-based URL: /playbooks/{playbook_slug}/approval-matrices
      const searchParams = new URLSearchParams();
      if (workspaceSlug) {
        searchParams.set('workspace_slug', workspaceSlug);
      }

      const url = `/playbooks/${playbookSlug}/approval-matrices${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetchClient(url, {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create approval matrix');
      }

      const result = await response.json();
      return { data: result.data as ApprovalMatrix, playbookSlug, workspaceSlug };
    },
    onSuccess: ({ playbookSlug, workspaceSlug }) => {
      // More targeted invalidation - only invalidate queries for this specific playbook/workspace
      queryClient.invalidateQueries({
        queryKey: ['approval-matrices', playbookSlug, workspaceSlug],
        exact: false  // Allow invalidating all pages/filters for this playbook
      });
      toast.success('Approval matrix created successfully');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to create approval matrix';
      if (error?.status === 404) {
        toast.error('Selected approval chain not found');
      } else {
        toast.error(message);
      }
    },
  });
};

