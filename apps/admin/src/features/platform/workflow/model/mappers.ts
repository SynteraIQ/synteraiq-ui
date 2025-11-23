import { ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { WorkflowStatus } from "@/src/features/platform/workflow/model/types";

export const mapWorkflowStatusToProposalStatus = (status: WorkflowStatus): ProposalStatus | undefined => {

    switch(status) {
        case WorkflowStatus.PENDING:
            return ProposalStatus.PENDING_APPROVAL;
        case WorkflowStatus.RUNNING:
            return ProposalStatus.IN_PROGRESS;
        case WorkflowStatus.COMPLETED:
            return ProposalStatus.APPROVED;
        case WorkflowStatus.FAILED:
            return ProposalStatus.REJECTED;
        case WorkflowStatus.SKIPPED:
            return ProposalStatus.SKIPPED;
        case WorkflowStatus.WAITING:
            return ProposalStatus.PENDING_APPROVAL;
        case WorkflowStatus.PAUSED:
        case WorkflowStatus.ON_HOLD:
            return ProposalStatus.ON_HOLD;
        default:
            return undefined
    }
}