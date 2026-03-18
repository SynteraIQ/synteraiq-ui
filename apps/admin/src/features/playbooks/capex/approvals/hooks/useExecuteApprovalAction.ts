import { useCallback } from 'react';
import { toast } from 'sonner';
import { useApprovalAction } from '@/src/features/playbooks/capex/approvals/api/useApprovalsApi';
import { getApprovalActionSuccessMessage } from '@/src/features/playbooks/capex/approvals/model/types';
import { showErrorToast } from '@/src/features/platform/common/utils/error-handler';

type ApprovalActionType = 'approve' | 'reject' | 'hold' | 'release';

interface ExecuteApprovalActionParams {
  approvalId: string;
  workflow_run_id?: string;
  step_id?: string;
  action: ApprovalActionType;
  reason?: string;
  comment?: string;
  /** Approved amount when differs from requested (triggers linked proposal workflow) */
  approved_amount?: number;
}

interface UseExecuteApprovalActionReturn {
  executeApprovalAction: (params: ExecuteApprovalActionParams) => Promise<void>;
  isExecuting: boolean;
}

/**
 * Hook for executing approval actions (approve, reject, hold, release)
 * Handles API calls, success notifications, and error handling
 *
 * @returns Object with executeApprovalAction function and isExecuting state
 *
 * @example
 * ```tsx
 * const { executeApprovalAction, isExecuting } = useExecuteApprovalAction();
 *
 * await executeApprovalAction({
 *   approvalId: approval.id,
 *   workflow_run_id: approval.workflow_run_id,
 *   step_id: approval.step_id,
 *   action: 'approve',
 *   reason: 'Approved',
 *   comment: 'Looks good'
 * });
 * ```
 */
export function useExecuteApprovalAction(): UseExecuteApprovalActionReturn {
  const { mutateAsync: executeApprovalActionApi, isPending: isExecuting } = useApprovalAction();

  const executeApprovalAction = useCallback(
    async (params: ExecuteApprovalActionParams) => {
      try {
        await executeApprovalActionApi(params);
        toast.success(getApprovalActionSuccessMessage(params.action));
      } catch (error: any) {
        showErrorToast(error);
        throw error; // Re-throw to allow caller to handle if needed
      }
    },
    [executeApprovalActionApi]
  );

  return {
    executeApprovalAction,
    isExecuting,
  };
}
