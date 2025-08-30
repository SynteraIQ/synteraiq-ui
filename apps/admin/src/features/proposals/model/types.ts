export interface Proposal {
    id: string;
    proposal_no: string;
    name: string;
    justification?: string;
    payback_roi?: string;
    category: 'unbudgeted' | 'budgeted' | string; // Add other possible values as needed
    status: ProposalStatus; // Add other possible statuses
    priority: 'low' | 'medium' | 'high' | string; // Add other priority levels if needed
    priority_display?: string;
    workspace_name?: string | null;  // Backend sends workspace_name
    department_name?: string | null;  // Keep for backward compatibility
    department?: string;  // Department display name
    requester_name?: string;  // Requester display name
    amount?: number;  // Budget amount from API response
    budget_requested?: string;  // Legacy: Requested budget amount
    workflow_stage?: string;  // Current workflow stage name
    current_step?: number;  // Current step in workflow
    total_steps?: number;  // Total workflow steps
    aop_project_id: string | null;
    aop_project_name: string | null;
    is_budgeted: boolean;
    budget_base: string; // Decimal as string for precision
    base_currency: string; // Could be more specific: 'INR' | 'USD' | 'EUR' etc.
    original_currency: string;
    total_capex: string; // Decimal as string
    total_opex: string; // Decimal as string
    total_cost: string; // Decimal as string
    submitted_by: string | null; // Likely a user ID
    submitter_name: string | null;
    submitted_at: string | null; // ISO 8601 date string
    is_approved: boolean;
    approved_at: string | null; // ISO 8601 date string
    attachment_count: number;
    has_sow: boolean;
    has_estimate: boolean;
    created_at: string; // ISO 8601 date string
    updated_at: string; // ISO 8601 date string
    workflow_template_id: string | null;
    workflow_definition_id: string | null;
    workflow_run_id: string | null;  // The actual workflow run ID from backend
    
    // Enhanced workflow fields from backend
    current_step_name?: string;  // Name of current step (e.g., "General Manager Approval")
    completed_steps?: number;    // Number of completed steps
    progress_percentage?: number; // Backend-calculated progress percentage
    cost_breakdown?: Record<string, Record<string, number>>;
    
    // TAT metrics (NEW)
    tat_metrics?: TATMetrics | null;
}

// TAT (Total Approval Time) Metrics
export interface TATMetrics {
    total_elapsed_days: number;  // Total days since submission
    business_days: number;  // Business days only
    days_at_current_stage: number;  // Days pending at current stage
    sla_status: 'on_track' | 'at_risk' | 'breached';  // SLA compliance
    sla_percentage: number;  // Percentage of SLA consumed
    target_days: number;  // SLA target based on priority
}

export const ProposalStatus = {
    DRAFT: "draft",
    SUBMITTED: "submitted",
    PENDING_APPROVAL: "pending_approval",
    APPROVED: "approved",
    REJECTED: "rejected",
    ON_HOLD: "on_hold",
    CANCELLED: "cancelled",
    IN_PROGRESS: "in_progress",
    IN_REVIEW: "in_review",
    FAILED: "failed",
    EXPIRED: "expired",
    ADDITION: "addition",
    WORK_IN_PROGRESS: "work_in_progress",
    PROVISIONAL: "provisional",
    PROJECT_FOR_FY26: "project_for_fy26",
    DELAYED: "delayed",
    SKIPPED: "skipped",
} as const;



export type ProposalStatus = typeof ProposalStatus[keyof typeof ProposalStatus];

export interface ProposalSteps {
    step: string;
    status: 'completed' | 'pending' | 'in_progress';
    timestamp?: string;
    approver?: string;
    comments?: string;
}

export interface ProposalWithSteps extends Proposal {
    steps_completed: ProposalSteps[];
}