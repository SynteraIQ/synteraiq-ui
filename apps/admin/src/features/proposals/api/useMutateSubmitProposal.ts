import { fetchClient } from '@/src/utils/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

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

  return useMutation<any, Error, { proposalId: string; notes?: string }>({
    mutationKey: ['submit-proposal'],
    mutationFn: async ({ proposalId, notes }) => {
      const response = await fetchClient(`/finance/capex/proposals/${proposalId}/submit`, {
        method: 'POST',
        body: notes ? JSON.stringify({ notes }) : undefined,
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
    },
  });
};