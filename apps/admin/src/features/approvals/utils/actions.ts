import { Approval } from "../model/types";
import { ApprovalAction } from "../model/types";
import { ProposalStatus } from "../../proposals/model/types";

export const shouldShowAction = (approval: Approval, action: ApprovalAction) => {
    switch (action) {
        case 'approve':
            return approval.status === ProposalStatus.PENDING_APPROVAL;
        case 'reject':
            return approval.status === ProposalStatus.PENDING_APPROVAL || approval.status === ProposalStatus.SUBMITTED || approval.status === ProposalStatus.ON_HOLD;
        case 'hold':
            return approval.status === ProposalStatus.PENDING_APPROVAL;
        case 'release':
            return approval.status === ProposalStatus.ON_HOLD;
    }
    return true;
}
