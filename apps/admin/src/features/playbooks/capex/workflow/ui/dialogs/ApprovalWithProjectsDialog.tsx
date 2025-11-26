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
      mode="hod"
      showComment
      title="Approve & Allocate Budget"
      subtitle={
        proposalName
          ? `${proposalName} · Review and adjust the allocations before approving.`
          : 'Review and adjust the allocations before approving.'
      }
      infoMessage="Review and adjust the budget allocation amounts below. You can edit the amounts before approving."
      commentLabel="Approval Note (optional)"
      commentPlaceholder="Add notes about this approval decision..."
      commentHelperText="Your note will be recorded in the approval history."
      isSubmitting={isSubmitting}
      primaryActionLabel="Approve & Allocate"
      requireExactMatch={false}
    />
  );
};
