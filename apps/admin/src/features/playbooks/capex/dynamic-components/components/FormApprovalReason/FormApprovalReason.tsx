import { FormApprovalReason as CapexFormApprovalReason } from '@/src/features/playbooks/capex/approvals/ui/FormApprovalReason/FormApprovalReason';
import { ApprovalAction } from '@/src/features/playbooks/capex/approvals/model/types';
import { FormApprovalReasonProps } from './FormApprovalReason.types';

/**
 * Dynamic component wrapper for the CapEx FormApprovalReason component.
 * Allows the approval reason form to be used as a dynamic component.
 */
export const FormApprovalReason = ({
    action,
    proposal_id,
    workflow_run_id,
    step_id
}: FormApprovalReasonProps) => {
    return (
        <CapexFormApprovalReason
            action={action as ApprovalAction}
            approvalId={proposal_id}
            workflow_run_id={workflow_run_id}
            step_id={step_id}
        />
    );
};
