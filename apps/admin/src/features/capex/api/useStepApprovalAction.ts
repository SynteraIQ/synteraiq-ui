/**
 * Step-based approval action hooks for workflow execution
 * 
 * This hook handles approval actions at the workflow step level,
 * using step_run_id instead of proposal_id.
 * 
 * API Endpoints:
 * - POST /workflows/runs/{workflow_runs_id}/steps/{step_id}/approve
 * - POST /workflows/runs/{workflow_runs_id}/steps/{step_id}/reject
 * - POST /workflows/runs/{workflow_runs_id}/steps/{step_id}/hold
 * - POST /workflows/runs/{workflow_runs_id}/steps/{step_id}/release
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchClient } from '@/src/shared/utils/api-client';
import { parseErrorResponse } from '@/src/shared/utils/error-handler';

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
            // Prepare query parameters based on action
            const queryParams = new URLSearchParams();

            // For reject, hold, and release: include reason
            if (action !== 'approve') {
                if (reason) {
                    queryParams.append('reason', reason);
                }
                if (comment) {
                    queryParams.append('comment', comment);
                }
            } else {
                // For approve: only include comment if provided
                if (comment) {
                    queryParams.append('comment', comment);
                }
            }

            const queryString = queryParams.toString();
            const url = `/workflows/runs/${workflowRunId}/steps/${stepId}/${action}${queryString ? `?${queryString}` : ''}`;

            const response = await fetchClient(
                url,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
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

