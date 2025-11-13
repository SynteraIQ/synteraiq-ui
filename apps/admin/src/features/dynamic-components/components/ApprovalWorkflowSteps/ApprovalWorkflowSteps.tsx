/**
 * ApprovalWorkflowSteps Dynamic Component
 *
 * Fetches approval data by ID and displays workflow steps using WorkflowVerticalStepsPanel.
 */

import { useMemo } from 'react';
import { WorkflowVerticalStepsPanel } from '@/src/features/shared/workflow/ui/WorkflowVerticalStepsPanel';
import { useApprovalList } from '@/src/features/capex/approvals/api/useApprovalsApi';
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
  // Fetch approvals list
  const { data: approvalsData, isLoading, error } = useApprovalList({
    enabled: !!proposal_id,
  });

  console.log('🔍 approvalsData123:', approvalsData);

  // Find the specific approval from the list
  const approval = useMemo(() => {
    if (!approvalsData?.items) return null;
    return approvalsData.items.find((a) => a.id === proposal_id);
  }, [proposal_id, approvalsData]);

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
      workflowInstanceId={approval.workflow_run_id}
      selectedApproval={approval}
    />
  );
}
