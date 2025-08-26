export interface Approval {
    id: string;
    proposal_id?: string;
    project_name?: string;
    workflow_id?: string;
    workflow_run_id?: string;
    proposal_name?: string;
    department: string;
    amount: number;
    requester_name?: string;
    requester_email?: string;
    request_date?: string;
    due_date?: string;
    priority?: string;
    urgency?: string;
    days_pending?: number;
    budget_available?: number;
    current_stage?: string;
    status: string;
    description?: string;
    attachments?: any[];
    comments?: any[];
    approval_level?: string;
    current_step?: number;
    total_steps?: number;
    approvers?: any[];
    created_at?: string;
    updated_at?: string;
}

export const ApprovalActions = {
    APPROVE: 'approve',
    REJECT: 'reject',
    HOLD: 'hold'
} as const;

export type ApprovalAction = typeof ApprovalActions[keyof typeof ApprovalActions];


export const ApprovalReasons = {
    MEETING_REQUESTED: 'MEETING_REQUESTED',
    ASKED_FOR_INFORMATION: 'ASKED_FOR_INFORMATION',
    OTHER: 'OTHER'
} as const;

export type ApprovalReason = typeof ApprovalReasons[keyof typeof ApprovalReasons];