export interface Proposal {
    id: string;
    proposal_no: string;
    name: string;
    description?: string; // Added from new backend response
    justification?: string;
    payback_roi?: string | null;
    notes_for_approval?: string | null; // Added from new backend response
    category: 'unbudgeted' | 'budgeted' | string; // Add other possible values as needed
    status: ProposalStatus; // Add other possible statuses
    priority: 'low' | 'medium' | 'high' | string; // Add other priority levels if needed
    priority_display?: string;
    fiscal_year?: number; // Added from new backend response
    
    // Playbook context (REQUIRED for multi-instance support)
    playbook_id: string; // Which playbook instance created this
    playbook_name?: string; // Playbook display name (from join)
    playbook_version?: string; // Version at creation time
    
    workspace_id?: string; // Added from new backend response
    workspace_name?: string | null;  // Backend sends workspace_name
    department_id?: string; // Added from new backend response
    department_name?: string | null;  // Keep for backward compatibility
    department?: string;  // Department display name
    requester_name?: string;  // Requester display name
    amount?: number | string;  // Budget amount from API response - can be string or number
    budget_requested?: string;  // Legacy: Requested budget amount
    workflow_stage?: string;  // Current workflow stage name
    current_step?: number | null;  // Current step in workflow
    total_steps?: number | null;  // Total workflow steps
    aop_project_id: string | null;
    aop_project_name: string | null;
    is_budgeted: boolean;
    budget_base: string; // Decimal as string for precision
    budget_base_display?: string; // Formatted display for budget
    
    // Cross-utilization fields
    cross_util_type?: 'none' | 'internal' | 'external';
    cross_util_initiator_selections?: Array<{
        project_id: string;
        amount: number;
        project_name: string;
    }>;
    budget_shortfall?: number;
    budget_shortfall_display?: string;

    // Budget Allocation (from AOP Project)
    budget_available?: number;
    budget_allocated?: number;
    budget_reserved?: number;
    budget_available_display?: string;
    budget_allocated_display?: string;
    budget_reserved_display?: string;

    base_currency: string; // Could be more specific: 'INR' | 'USD' | 'EUR' etc.
    original_currency: string;
    total_capex: string; // Decimal as string
    total_opex: string; // Decimal as string
    total_cost: string; // Decimal as string
    capex?: string; // Added from new backend response (alternative to total_capex)
    opex?: string; // Added from new backend response (alternative to total_opex)
    submission_count?: number; // Added from new backend response
    submitted_by: string | null; // Likely a user ID
    submitter_name: string | null;
    submitted_by_name?: string | null; // Display name of submitter
    submitted_at: string | null; // ISO 8601 date string
    created_by?: string; // Added from new backend response
    approved_by?: string | null; // Added from new backend response
    approver_name?: string | null; // Added from new backend response
    is_approved?: boolean; // Made optional
    approved_at: string | null; // ISO 8601 date string
    approved_at_display?: string; // Formatted display date
    approval_notes?: string | null; // Added from new backend response
    rejection_reason?: string | null; // Added from new backend response
    attachment_count: number;
    attachments?: Array<{
        id?: string;
        file_name: string;
        file_extension: string;
        file_size?: number;
        attachment_type: string;
        description?: string | null;
        download_url?: string | null;
        preview_url?: string | null;
        uploaded_at?: string;
    }>;
    has_sow: boolean;
    has_estimate: boolean;
    created_at: string; // ISO 8601 date string
    created_at_display?: string; // Formatted display date
    updated_at: string; // ISO 8601 date string
    updated_at_display?: string; // Formatted display date
    updated_by?: string | null; // Added from new backend response
    workflow_template_id?: string | null; // Made optional
    workflow_definition_id: string | null;
    workflow_run_id: string | null;  // The actual workflow run ID from backend
    workflow_state?: any; // Added from new backend response - workflow state object
    
    // Locking fields (NEW)
    is_locked?: boolean; // Added from new backend response
    unlocked?: boolean; // Added from new backend response  
    locked_at?: string | null; // Added from new backend response
    locked_by?: string | null; // Added from new backend response
    lock_reason?: string | null; // Added from new backend response
    
    // Enhanced workflow fields from backend
    current_step_name?: string;  // Name of current step (e.g., "General Manager Approval")
    completed_steps?: number;    // Number of completed steps
    progress_percentage?: number; // Backend-calculated progress percentage
    cost_breakdown?: Record<string, Record<string, number>> | null;

    // Project Management fields (NEW)
    pm_name?: string | null; // Project Manager name
    proposed_start_date?: string | null; // Proposed start date (ISO 8601)
    proposed_end_date?: string | null; // Proposed end date (ISO 8601)
    total_budget?: number | null; // Total project budget
    /** Formatted total AOP project budget (list API / enrichment) */
    total_budget_display?: string | null;

    // TAT metrics
    tat?: any; // Raw TAT data from backend
    tat_metrics?: TATMetrics | null; // Processed TAT metrics
    
    // Semantic status for frontend display (provided by backend)
    statusSemantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
    statusLabel?: string;
    status_display?: string; // Backend-provided display status (e.g., "Awaiting Approval")
    
    // Backend-formatted display values
    amountDisplay?: string;
    budgetDisplay?: string;
    amount_display?: string;
    amount_abs?: number;
    amount_display_value?: number;
    amount_currency_unit?: string;
    fiscal_year_display?: string;
    submitter_display?: string;
    submitted_at_display?: string;
    department_display?: string;

    total_capex_abs?: number;
    total_capex_display_value?: number;
    total_capex_currency_unit?: string;
    total_opex_abs?: number;
    total_opex_display_value?: number;
    total_opex_currency_unit?: string;
    total_cost_abs?: number;
    total_cost_display_value?: number;
    total_cost_currency_unit?: string;

    budget_available_abs?: number;
    budget_available_display_value?: number;
    budget_available_currency_unit?: string;
    budget_allocated_abs?: number;
    budget_allocated_display_value?: number;
    budget_allocated_currency_unit?: string;
    budget_reserved_abs?: number;
    budget_reserved_display_value?: number;
    budget_reserved_currency_unit?: string;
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

// Workflow Types for Backend Integration
export interface WorkflowStepConfig {
    id: string;
    name: string;
    role: string;
    type: 'approval' | 'notification' | 'action';
    level: number;
    required: boolean;
    sequence: number;
    timeout_hours: number;
}

export interface WorkflowStepContext {
    amount: number;
    proposal_id: string;
    step_config: WorkflowStepConfig;
    original_type: string;
    due_date: string;
    eligible_approvers: string[];
    sla_status: 'on_track' | 'at_risk' | 'breached';
}

export interface WorkflowStep {
    id: string;
    workflow_run_id: string;
    step_id: string;
    step_name: string;
    step_type: 'approval' | 'notification' | 'action';
    status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
    context: WorkflowStepContext;
    result: any | null;
    started_at: string | null;
    completed_at: string | null;
    assigned_to: string | null;
    completed_by: string | null;
    error_message: string | null;
    retry_count: number;
}

export interface WorkflowRunContext {
    amount: number;
    category: string;
    priority: string;
    proposal_id: string;
    proposal_no: string;
    submitter_id: string;
    proposal_name: string;
    approval_amount: number;
    submission_notes: string;
    /** Optional display value for amount (e.g. in Lacs) when context is enriched */
    amount_display_value?: number;
}

export interface WorkflowRun {
    id: string;
    workflow_definition_id: string;
    run_number: string;
    entity_type: 'capex_proposal';
    entity_id: string;
    status: 'running' | 'completed' | 'failed' | 'cancelled';
    current_step: string | null;
    context: WorkflowRunContext;
    started_at: string;
    completed_at: string | null;
    started_by: string;
    workspace_id: string;
    account_id: string;
    error_message: string | null;
    steps: WorkflowStep[];
}

export interface WorkflowRunResponse {
    success: boolean;
    data: WorkflowRun;
    message: string;
    timestamp: string;
}