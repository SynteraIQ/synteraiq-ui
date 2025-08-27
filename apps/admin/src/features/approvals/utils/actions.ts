import { Approval } from "../model/types";
import { ApprovalAction } from "../model/types";

export const shouldShowAction = (approval: Approval, action: ApprovalAction) => {
    switch (action) {
        case 'approve':
            return approval.status === 'pending_approval';
        case 'reject':
            return approval.status === 'pending_approval' || approval.status === 'submitted' || approval.status === 'on_hold';
        case 'hold':
            return approval.status === 'pending_approval';
        case 'release':
            return approval.status === 'onhold' || approval.status === 'on_hold';
    }
    return true;
}
