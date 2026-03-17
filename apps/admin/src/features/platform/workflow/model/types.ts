
export const WorkflowStatus = {
    PENDING: 'pending', // pending_approval
    RUNNING: 'running', // in_progress
    COMPLETED: 'completed', // approved
    FAILED: 'failed', // rejected
    SKIPPED: 'skipped', // skipped
    WAITING: 'waiting', // waiting for approval
    PAUSED: 'paused', // paused
    ON_HOLD: 'on_hold', // on hold - awaiting release
} as const;




export type WorkflowStatus = typeof WorkflowStatus[keyof typeof WorkflowStatus];


export interface WorkflowStatusStyle {
    color?: string;
    bg?: string;
    text?: string;
    dot?: string;
    border?: string;
    ring?: string;
}


export interface WorkflowStep {
    id?: string;
    step_id: string;
    step_definition_id?: string;  // Step definition ID (for matching parent_group_id)
    parent_group_id?: string;  // Parent approval_chain step_definition_id (for nested grouping)
    step_name: string;
    step_type?: string;  // Type of step (approval, notification, etc.)
    status: WorkflowStatus;
    status_raw?: string;
    status_label?: string;  // Human-readable status
    status_display?: string;  // Backend-provided display status (e.g., "Awaiting Approval")
    status_semantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';  // Semantic status for UI
    status_style?: WorkflowStatusStyle;  // Tailwind utility classes for styling
    status_color?: string;  // Convenience color token
    is_trigger_step?: boolean;
    amount?: number | string;
    amount_display?: string;
    submitted_by_id?: string;
    submitted_by_name?: string;
    submitted_at?: string;
    submitted_at_display?: string;
    submitted_at_relative?: string;

    sequence?: number;  // Step sequence/order number

    // Assignment information (flattened from backend)
    assignment_type?: 'user' | 'role' | 'business_role' | 'dynamic' | 'none';  // Type of assignment
    assignment?: Record<string, any>;  // Full polymorphic assignment object
    assigned_to_ids?: string[];  // Array of resolved user IDs
    assigned_to?: string;  // Display string (e.g., "CEO (Roja Rani)" or "Roja Rani, John Doe")
    assigned_to_id?: string;  // Legacy - first user ID for backward compatibility
    assigned_to_name?: string;  // Legacy field
    assigned_to_email?: string;  // Legacy field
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
    actor_id?: string;  // User who performed the action (approved/rejected/completed)
    completed_by_id?: string;
    completed_by_name?: string;
    completed_by_email?: string;
    days_pending?: number;

    // SLA and workflow info
    sla_status?: 'on_track' | 'at_risk' | 'breached';  // SLA compliance
    sla_status_semantic?: 'success' | 'warning' | 'error';  // Semantic status for SLA
    timeout_hours?: number;
    required?: boolean;

    // Role and level info
    role?: string;
    level?: string;

    // Permissions from backend
    can_approve?: boolean;
    can_reject?: boolean;
    can_comment?: boolean;
    can_delegate?: boolean;

    // Error handling
    error_message?: string;
    retry_count?: number;

    // Legacy/additional fields
    comments?: string;
    decision?: string;
    metadata?: Record<string, any>;

    // Full context from backend - FLATTENED structure (no config/data wrappers)
    // Contains all step configuration fields directly at root level:
    // {id, type, level, metadata: {...}, assignment: {...}, resolved_assignees: [...]}
    context?: {
        id?: string;
        type?: string;
        level?: number;
        metadata?: Record<string, any>;  // Cross-util, SLA, etc.
        assignment?: Record<string, any>;  // Assignment configuration
        resolved_assignees?: string[];  // Resolved user IDs
        inputs?: Record<string, any>;
        agent_type?: string;
        [key: string]: any;
    };

    // Result from backend (step_run.result) - used for approval_notes, etc. in timeline
    result?: Record<string, any>;

    // Legacy enhanced fields (may be deprecated in favor of above)
    is_overdue?: boolean;  // Whether the step is overdue
    completion_percentage?: number;  // Step completion progress (0-100)
    approved_by?: string;  // Who approved this step
    approved_at?: string;  // When it was approved
    rejection_reason?: string;  // Reason for rejection if rejected
    hold_reason?: string;  // Reason for hold if on_hold
    approval_notes?: string;  // Notes/reason when step was approved
    conditions?: string[];  // Approval conditions/requirements
    actions_taken?: string[];  // Actions taken at this step
    dependencies?: string[];  // Step dependencies
    is_parallel?: boolean;  // Whether this step runs in parallel
}



