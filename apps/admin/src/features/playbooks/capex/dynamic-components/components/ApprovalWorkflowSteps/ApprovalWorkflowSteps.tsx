/**
 * ApprovalWorkflowSteps Dynamic Component
 *
 * Fetches approval data by ID and displays workflow steps using WorkflowVerticalStepsPanel.
 */

import { useMemo, useCallback } from 'react';
import { WorkflowVerticalStepsPanel } from '@/src/features/platform/workflow/ui/WorkflowVerticalStepsPanel';
import { useApprovalList } from '@/src/features/playbooks/capex/approvals/api/useApprovalsApi';
import { useExecuteApprovalAction } from '@/src/features/playbooks/capex/approvals/hooks';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/playbooks/capex/approvals/model/types';
import { useIqPanel } from '@synteraiq/design-system';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export interface ApprovalWorkflowStepsProps {
  /**
   * The approval ID to fetch and display workflow steps for
   */
  proposal_id: string;
}

export function ApprovalWorkflowSteps({
  proposal_id
}: ApprovalWorkflowStepsProps) {
  // Initialize hooks
  const { executeApprovalAction } = useExecuteApprovalAction();
  const { sendMessage } = useIqPanel();

  // Fetch approvals list
  const { data: approvalsData, isLoading, error } = useApprovalList();

  console.log('🔍 approvalsData123:', approvalsData);

  // Find the specific approval from the list
  const approval = useMemo(() => {
    if (!approvalsData?.items) return null;
    return approvalsData.items.find((a) => a.id === proposal_id);
  }, [proposal_id, approvalsData]);

  // Handle approval actions
  const handleApprovalAction = useCallback(async (approval: Approval, action: ApprovalAction) => {
    const actionMessage = `${approval.proposal_details?.name}, proposal id ${approval.proposal_details?.proposal_id}, with workflow run id ${approval.workflow_run_id} and step id ${approval.step_id}`;
    // For reject, hold (pause), and release actions, send a message in the chat
    if (action === ApprovalActions.REJECT) {
      sendMessage(`Reject approval ${actionMessage}`);
      return;
    }

    if (action === ApprovalActions.HOLD) {
      sendMessage(`Hold approval ${actionMessage}`);
      return;
    }

    if (action === ApprovalActions.RELEASE) {
      sendMessage(`Release approval ${actionMessage}`);
      return;
    }

    // For approve action, call the approve hook
    if (action === ApprovalActions.APPROVE) {
      try {
        // Get comment from extended approval object (passed from dialog)
        const approvalComment = (approval as any).comment;
        await executeApprovalAction({
          approvalId: approval.id,
          workflow_run_id: approval.workflow_run_id,
          step_id: approval.step_id,
          action,
          reason: 'Approved',
          comment: approvalComment || 'Approved via UI'
        });
        toast.success('Approval action executed successfully');
      } catch (error: any) {
        toast.error('Failed to execute approval action');
        console.error('Failed to execute approval action:', error);
      }
    }
  }, [executeApprovalAction, sendMessage, proposal_id]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Loading approval...</span>
      </div>
    );
  }

  // Error state - API error
  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
        <p className="text-sm font-medium text-destructive">Error loading approval</p>
        <p className="text-sm text-destructive/80 mt-1">
          {error instanceof Error ? error.message : 'Failed to fetch approval data'}
        </p>
      </div>
    );
  }

  // Error state - approval not found
  if (!approval) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
        <p className="text-sm font-medium text-destructive">Approval not found</p>
        <p className="text-sm text-destructive/80 mt-1">
          No approval found with ID: {proposal_id}
        </p>
      </div>
    );
  }

  // Error state - no workflow_run_id available
  if (!approval.workflow_run_id) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
        <p className="text-sm font-medium text-destructive">Missing workflow information</p>
        <p className="text-sm text-destructive/80 mt-1">
          This approval does not have an associated workflow run
        </p>
      </div>
    );
  }

  // Render the workflow steps panel
  // Note: WorkflowVerticalStepsPanel handles its own data fetching, approval actions, and loading states
  return (
    <WorkflowVerticalStepsPanel
      onApprovalAction={(approval: any, action: string) => {
        handleApprovalAction(approval as Approval, action as ApprovalAction);
      }}
      workflowInstanceId={approval.workflow_run_id}
      selectedApproval={approval as any}
    />
  );
}
