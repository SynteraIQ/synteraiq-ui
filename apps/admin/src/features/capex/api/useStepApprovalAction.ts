/**
 * Step-based approval action hooks for workflow execution
 * 
 * This hook handles approval actions at the workflow step level,
 * using step_run_id instead of proposal_id.
 * 
 * API Endpoints:
 * - POST /finance/capex/approvals/step/{step_id}/approve
 * - POST /finance/capex/approvals/step/{step_id}/reject
 * - POST /finance/capex/approvals/step/{step_id}/hold
 * - POST /finance/capex/approvals/step/{step_id}/release
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/utils/api-client';
import { parseErrorResponse } from '@/src/utils/error-handler';

interface StepApprovalActionParams {
    stepId: string;
    workflowRunId: string;
    action: 'approve' | 'reject' | 'hold' | 'release';
    reason?: string;
    comment?: string;
}

/**
 * Hook to execute approval actions on workflow steps
 * 
 * @example
 * ```tsx
 * const { mutateAsync: executeStepAction } = useStepApprovalAction();
 * 
 * await executeStepAction({
 *   stepId: 'step_run_123',
 *   workflowRunId: 'workflow_run_456',
 *   action: 'approve',
 *   comment: 'Looks good'
 * });
 * ```
 */
export const useStepApprovalAction = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            stepId,
            workflowRunId,
            action,
            reason,
            comment,
        }: StepApprovalActionParams) => {
            // Prepare request body based on action
            const requestBody: Record<string, any> = {};

            // For reject, hold, and release: include reason
            if (action !== 'approve') {
                if (reason) {
                    requestBody.reason = reason;
                }
                if (comment) {
                    requestBody.comment = comment;
                }
            } else {
                // For approve: only include comment if provided
                if (comment) {
                    requestBody.comment = comment;
                }
            }

            const response = await fetchClient(
                `/finance/capex/approvals/step/${stepId}/${action}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                }
            );

            if (!response.ok) {
                const error = await parseErrorResponse(
                    response,
                    `Failed to ${action} workflow step`
                );
                throw error;
            }

            return response.json();
        },
        onSuccess: (data, variables) => {
            // Invalidate workflow running status to refresh the UI
            queryClient.invalidateQueries({
                queryKey: ['workflow-running-status', variables.workflowRunId],
            });

            // Also invalidate approvals list in case user navigates there
            queryClient.invalidateQueries({ queryKey: ['approvals'] });
        },
    });
};

