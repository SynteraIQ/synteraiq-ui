import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { buildProposalEndpoint } from '@/src/features/platform/common/utils/api-url-builder';
import { usePlaybookRoute } from '@/src/features/platform/playbooks/providers/PlaybookRouteContext';

/**
 * Approval Matrix Error type
 */
export interface ApprovalMatrixError {
  code: 'NO_APPROVAL_MATRIX' | 'NO_APPROVAL_CHAIN';
  message: string;
  errors?: {
    proposal_amount?: number;
    proposal_category?: string;
    workspace_id?: string | null;
    suggestion?: string;
  };
}

/**
 * Check if error is an approval matrix configuration error
 */
export function isApprovalMatrixError(error: any): error is ApprovalMatrixError {
  return error?.code === 'NO_APPROVAL_MATRIX' || error?.code === 'NO_APPROVAL_CHAIN';
}

/**
 * Hook for submitting an existing draft proposal
 * Note: For creating and submitting in one atomic operation, use useMutateCreateAndSubmitCapex
 * which calls the /finance/capex/proposals/create-and-submit endpoint
 */
export const useMutateSubmitProposal = () => {
  const queryClient = useQueryClient();

  // Get playbook context from route
  const { playbookSlug: contextPlaybookSlug } = usePlaybookRoute();

  return useMutation<any, Error, { proposalId: string; notes?: string; playbookSlug?: string; workspaceSlug?: string; cross_util_initiator_selections?: Array<{project_id: string; amount: number; project_name: string}> }>({
    mutationKey: ['submit-proposal'],
    mutationFn: async ({ proposalId, notes, playbookSlug: overridePlaybookSlug, workspaceSlug, cross_util_initiator_selections }) => {
      // Use override if provided, otherwise use context
      const playbookSlug = overridePlaybookSlug || contextPlaybookSlug;

      if (!playbookSlug) {
        throw new Error('playbookSlug is required to submit a proposal');
      }

      // Build slug-based endpoint
      const endpoint = buildProposalEndpoint(playbookSlug, `${proposalId}/submit`, workspaceSlug);

      // Prepare submission payload
      const submissionPayload: any = {};
      if (notes) {
        submissionPayload.notes = notes;
      }
      if (cross_util_initiator_selections && cross_util_initiator_selections.length > 0) {
        submissionPayload.cross_util_initiator_selections = cross_util_initiator_selections;
      }

      const response = await fetchClient(endpoint, {
        method: 'POST',
        body: Object.keys(submissionPayload).length > 0 ? JSON.stringify(submissionPayload) : undefined,
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle structured error response (detail.code)
        if (errorData.detail && typeof errorData.detail === 'object') {
          const detail = errorData.detail;
          
          // For approval matrix errors, throw a custom error with all details
          if (detail.code === 'NO_APPROVAL_MATRIX' || detail.code === 'NO_APPROVAL_CHAIN') {
            const error: any = new Error(detail.message);
            error.code = detail.code;
            error.errors = detail.errors;
            error.status = response.status;
            throw error;
          }
          
          // For other structured errors
          throw new Error(detail.message || 'Failed to submit proposal');
        }
        
        // For legacy string errors
        throw new Error(errorData.detail || errorData.message || 'Failed to submit proposal');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate proposals list to refresh the data
      queryClient.invalidateQueries({ queryKey: ['capex-proposals'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
};