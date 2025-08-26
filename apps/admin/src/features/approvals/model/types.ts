export interface Approval {
    id: string;
    proposal_id?: string;
    project_name?: string;
    workflow_id?: string;
    workflow_run_id?: string;
    proposal_name?: string;
    department: string;
    amount: number;
    
    // Enhanced amount display fields
    amount_display?: string;
    amount_in_inr?: number;
    approval_level?: string;
    approval_level_code?: string;
    approval_level_color?: string;
    threshold_indicator?: string;
    
    // Status fields
    status: string;
    status_display?: string;
    status_context?: string;
    
    // Timeout and urgency
    timeout_status?: any;
    is_overdue?: boolean;
    urgency?: string;
    urgency_color?: string;
    time_remaining_display?: string;
    
    // Progress tracking
    current_step?: number;
    total_steps?: number;
    progress_percentage?: number;
    
    // Approval hierarchy
    approval_hierarchy?: any[];
    required_approvers?: number;
    approvers_completed?: number;
    next_approver?: string;
    
    // UI helper flags
    can_bulk_approve?: boolean;
    requires_meeting?: boolean;
    has_conditions?: boolean;
    
    // Existing fields
    requester_name?: string;
    requester_email?: string;
    request_date?: string;
    due_date?: string;
    submitted_at?: string;
    priority?: string;
    days_pending?: number;
    budget_available?: number;
    current_stage?: string;
    description?: string;
    attachments?: any[];
    comments?: any[];
    approvers?: any[];
    created_at?: string;
    updated_at?: string;
    step_run_id?: string;
    step_name?: string;
    approval_workflow?: any;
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