
export const WorkflowStatus = {
    PENDING: 'pending', // pending_approval
    RUNNING: 'running', // in_progress
    COMPLETED: 'completed', // approved
    FAILED: 'failed', // rejected
    SKIPPED: 'skipped', // skipped
    WAITING: 'waiting', // on_hold
    PAUSED: 'paused', // on_hold
} as const;




export type WorkflowStatus = typeof WorkflowStatus[keyof typeof WorkflowStatus];


export interface WorkflowStep {
    id?: string;
    step_id: string;
    step_name: string;
    step_type?: string;  // Type of step (approval, notification, etc.)
    status: WorkflowStatus;
    status_label?: string;  // Human-readable status
    status_display?: string;  // Backend-provided display status (e.g., "Awaiting Approval")
    status_semantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';  // Semantic status for UI
    
    // Assignment information
    assigned_to?: string;
    assigned_to_name?: string;
    assigned_to_email?: string;
    assigned_on?: string;  // Raw ISO date
    assigned_on_display?: string;  // Backend-formatted display date
    assigned_on_relative?: string;  // Relative time (e.g., "14 hours ago")
    
    // Timing information  
    started_at?: string;  // Raw ISO date
    started_at_display?: string;  // Backend-formatted display date
    started_at_relative?: string;  // Relative time
    completed_at?: string;  // Raw ISO date
    completed_at_display?: string;  // Backend-formatted display date
    completed_at_relative?: string;  // Relative time
    due_date?: string;  // Raw ISO date
    due_date_display?: string;  // Backend-formatted display date
    due_date_relative?: string;  // Relative time
    
    // Completion information
    completed_by_name?: string;
    completed_by_email?: string;
    days_pending?: number;
    
    // SLA and permissions from backend
    sla_status?: 'on_track' | 'at_risk' | 'breached';  // SLA compliance
    sla_status_semantic?: 'success' | 'warning' | 'error';  // Semantic status for SLA
    can_approve?: boolean;
    can_reject?: boolean;
    can_comment?: boolean;
    can_delegate?: boolean;
    
    // Amount threshold for this step
    amount_threshold?: number;
    amount_threshold_display?: string;  // Backend-formatted amount
    
    // Legacy/additional fields
    comments?: string;
    decision?: string;
    metadata?: Record<string, any>;
    
    // Legacy enhanced fields (may be deprecated in favor of above)
    is_overdue?: boolean;  // Whether the step is overdue
    completion_percentage?: number;  // Step completion progress (0-100)
    approved_by?: string;  // Who approved this step
    approved_at?: string;  // When it was approved
    rejection_reason?: string;  // Reason for rejection if rejected
    conditions?: string[];  // Approval conditions/requirements
    actions_taken?: string[];  // Actions taken at this step
    dependencies?: string[];  // Step dependencies
    is_parallel?: boolean;  // Whether this step runs in parallel
    escalation_level?: number;  // Current escalation level
}



    