import { Approval } from "../model/types";
import { ApprovalAction } from "../model/types";
import { ProposalStatus } from "../../proposals/model/types";

export const shouldShowAction = (approval: Approval, action: ApprovalAction) => {
    // Handle both string literals and ProposalStatus constants
    const status = approval.status?.toLowerCase();

    // Debug logging to see what status values we're getting
    console.log('shouldShowAction check:', {
        approvalId: approval.id,
        status: approval.status,
        normalizedStatus: status,
        action: action,
        proposalName: approval.proposal_details?.name
    });

    switch (action) {
        case 'approve':
            return status === 'pending_approval' || status === 'submitted' || status === 'in_review' || status === 'pending' || status === 'waiting';
        case 'reject':
            return status === 'pending_approval' || status === 'submitted' || status === 'on_hold' || status === 'in_review' || status === 'pending' || status === 'waiting';
        case 'hold':
            return status === 'pending_approval' || status === 'submitted' || status === 'in_review' || status === 'pending' || status === 'waiting';
        case 'release':
            return status === 'on_hold' || status === 'paused';
    }
    return false;
}
