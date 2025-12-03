/**
 * Approval With Projects Dialog
 *
 * Special dialog for HOD approval in cross-utilization flow.
 * Integrates InternalProjectSelector to allow HOD to select/edit
 * which projects to use for budget allocation.
 */

import { CrossUtilAllocationDialog, CrossUtilSelection } from '@/src/features/playbooks/capex/cross-utilization/ui/CrossUtilAllocationDialog';
import type { AvailableProject } from '@/src/features/playbooks/capex/cross-utilization/model/types';

interface ApprovalWithProjectsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  stepId: string;
  proposalName?: string;

  // Cross-util specific
  departmentId: string;
  fiscalYear: number;
  shortfallAmount: number;
  initiatorSelections?: CrossUtilSelection[];
  availableProjects?: AvailableProject[];
  isLoadingProjects?: boolean;

  isSubmitting?: boolean;
  onSubmit: (values: { comment?: string; project_selections: CrossUtilSelection[] }) => void;
  currencyUnitOverride?: string;
  
  // Approval mode
  resolver?: string; // 'source' (HOD) or 'strategic' (SPG)
  
  // Database reference
  crossUtilRequestId?: string;
  
  // Proposal context
  proposalAmount?: number;  // Full proposal amount for context display
  proposalShortfall?: number;  // Budget shortfall from proposal
}

export const ApprovalWithProjectsDialog = ({
  isOpen,
  onClose,
  stepId,
  proposalName,
  departmentId,
  fiscalYear,
  shortfallAmount,
  initiatorSelections = [],
  availableProjects = [],
  isLoadingProjects = false,
  isSubmitting = false,
  onSubmit,
  currencyUnitOverride,
  resolver,
  crossUtilRequestId,
  proposalAmount,
  proposalShortfall,
}: ApprovalWithProjectsDialogProps) => {
  return (
    <CrossUtilAllocationDialog
      isOpen={isOpen}
      onClose={onClose}
      requiredAmount={shortfallAmount}
      initialSelections={initiatorSelections}
      availableProjects={availableProjects}
      isLoadingProjects={isLoadingProjects}
      currencyUnitOverride={currencyUnitOverride}
      onSubmit={({ selections, comment: submittedComment }) =>
        onSubmit({
          comment: submittedComment,
          project_selections: selections,
        })
      }
      resolver={(resolver as 'source' | 'initiator' | 'strategic') || 'source'}
      showComment
      crossUtilRequestId={crossUtilRequestId}
      proposalAmount={proposalAmount}
      proposalShortfall={proposalShortfall}
      title={resolver === 'strategic' ? "Allocate Budget from Departments" : "Approve & Allocate Budget"}
      subtitle={
        resolver === 'strategic'
          ? "Select departments and projects to fulfill the budget request. You can allocate from multiple departments."
          : proposalName
          ? `${proposalName} · Review and adjust the allocations before approving.`
          : 'Review and adjust the allocations before approving.'
      }
      infoMessage={
        resolver === 'strategic'
          ? "Select projects from any department with available budget. Total allocation must match the requested amount exactly."
          : "Review and adjust the budget allocation amounts below. You can edit the amounts before approving."
      }
      commentLabel="Approval Note (optional)"
      commentPlaceholder="Add notes about this approval decision..."
      commentHelperText="Your note will be recorded in the approval history."
      isSubmitting={isSubmitting}
      primaryActionLabel={resolver === 'strategic' ? "Approve & Allocate Budget" : undefined}
      requireExactMatch={resolver === 'strategic'}
    />
  );
};
