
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
    started_at?: string;
    completed_at?: string;
    assigned_to?: string;
    assigned_on?: string;  // When the step was assigned
    comments?: string;
    decision?: string;
    metadata?: Record<string, any>;
    
    // Enhanced fields from backend
    due_date?: string;  // Due date for this step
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
    sla_status?: 'on_track' | 'at_risk' | 'breached';  // SLA compliance
}



    