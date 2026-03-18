import { ProposalStatus } from "../../proposals/model/types";

// Note: Workflow steps with permissions are fetched from workflow API, not approval API

// Proposal details interface for comprehensive proposal information
export interface ProposalDetails {
    proposal_id: string;
    proposal_no: string;
    name?: string; // Proposal name
    description?: string; // Proposal description
    category: string; // budgeted/unbudgeted
    category_display: string;
    
    // Budget information
    budget_available: number; // From AOP project if budgeted, 0 if unbudgeted
    budget_available_display: string;
    budget_available_abs?: number;
    budget_available_display_value?: number;
    budget_available_currency_unit?: string;
    budget_requested: number; // Amount requested
    budget_requested_display: string;
    budget_requested_abs?: number;
    budget_requested_display_value?: number;
    budget_requested_currency_unit?: string;
    budget_allocated_display?: string; // Already allocated budget display
    budget_reserved_display?: string; // Reserved budget display
    cross_util_type?: string; // Cross-utilization type: 'internal', 'external', or 'none'
    budget_shortfall?: number; // Budget shortfall amount (raw value)
    budget_shortfall_display?: string; // Formatted budget shortfall for display
    
    // AOP Project info (if budgeted)
    aop_project_id?: string | null;
    aop_project_name?: string | null;
    aop_project_no?: string | null;
    wbs_number?: string | null;
    
    // Department info
    department_id?: string | null;
    department_name?: string | null;
    
    // Financial details
    fiscal_year: number;
    cost_breakdown?: any | null; // CAPEX/OPEX breakdown
    total_capex: number;
    total_opex: number;
    total_cost: number;
    total_capex_abs?: number;
    total_capex_display_value?: number;
    total_capex_currency_unit?: string;
    total_opex_abs?: number;
    total_opex_display_value?: number;
    total_opex_currency_unit?: string;
    total_cost_abs?: number;
    total_cost_display_value?: number;
    total_cost_currency_unit?: string;
    
    // Additional proposal fields
    justification?: string | null;
    payback_roi?: string | null;
    notes_for_approval?: string | null;
    
    // Attachment count
    attachment_count: number;

    // Attachments array (optional)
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
}

// Simplified workflow information (no steps - fetch from workflow API for that)
export interface ApprovalWorkflowInfo {
    workflow_run_id: string;
    run_number: string;
    status: string;
    started_at: string | null;
    progress_percentage: number;
    total_steps: number;
    completed_steps: number;
    current_step_id: string;
    current_step_name: string;
}

export interface Approval {
    // Core identifiers
    id: string;
    workflow_run_id?: string;
    step_id?: string;
    
    // Workflow info
    workflow?: ApprovalWorkflowInfo;
    
    // Status fields (approval-specific)
    status: ProposalStatus;
    status_display?: string;
    statusLabel?: string;
    statusSemantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
    
    // Urgency
    is_overdue?: boolean;
    
    // Progress tracking (workflow-specific)
    current_step?: number;
    total_steps?: number;
    progress_percentage?: number;
    
    // Approval hierarchy
    next_approver?: string;
    
    // Submission info
    requester_name?: string;
    submitted_at?: string;
    
    // Priority (approval-specific)
    priority?: string;
    priority_display?: string;
    
    // Audit
    created_at?: string;
    updated_at?: string;
    
    // Proposal details (all proposal data lives here)
    proposal_details?: ProposalDetails | null;
    
    // TAT metrics (approval-specific)
    tat_metrics?: TATMetrics | null;
}

// New enhanced approval structure from backend API response
export interface ApprovalListItem {
    id: string;
    step_run_id: string;
    step_name: string;
    workflow_run_id: string;
    status: ProposalStatus;
    status_label?: string;
    status_semantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
    next_approver?: string;
    due_date?: string;
    priority: string;
    priority_display?: string;
    submission_date?: string;
    days_pending: number;
    sla_status?: 'on_track' | 'at_risk' | 'breached';
    sla_percentage?: number;
    
    // Workflow context from backend
    workflow_context: {
        amount: number;
        approval_amount: number;
        category: string;
        priority: string;
        proposal_id: string;
        proposal_name: string;
        proposal_no: string;
        submission_notes: string;
        submitter_id: string;
    };
    
    // Full proposal details from backend
    proposal_details: {
        proposal_id: string;
        proposal_no: string;
        proposal_name: string;
        description?: string;
        justification?: string;
        category?: string;
        category_display?: string;
        fiscal_year?: number;
        workspace_id?: string;
        workspace_name?: string;
        department_id?: string;
        department_name?: string;
        requester_name?: string;
        submitter_name?: string;
        submitted_at?: string;
        budget_requested?: number;
        budget_requested_display?: string;
        budget_requested_abs?: number;
        budget_requested_display_value?: number;
        budget_requested_currency_unit?: string;
        budget_available?: number;
        budget_available_display?: string;
        budget_available_abs?: number;
        budget_available_display_value?: number;
        budget_available_currency_unit?: string;
        aop_project_id?: string | null;
        aop_project_name?: string | null;
        aop_project_no?: string | null;
        wbs_number?: string | null;
        total_capex?: number;
        total_opex?: number;
        total_cost?: number;
        total_capex_abs?: number;
        total_capex_display_value?: number;
        total_capex_currency_unit?: string;
        total_opex_abs?: number;
        total_opex_display_value?: number;
        total_opex_currency_unit?: string;
        total_cost_abs?: number;
        total_cost_display_value?: number;
        total_cost_currency_unit?: string;
        cost_breakdown?: Record<string, Record<string, number>> | null;
        attachment_count?: number;
        priority?: string;
        priority_display?: string;
        payback_roi?: string | null;
        notes_for_approval?: string | null;
        current_step?: number | null;
        total_steps?: number | null;
        progress_percentage?: number;
        workflow_stage?: string;
        current_step_name?: string;
        completed_steps?: number;
        status?: ProposalStatus;
        status_label?: string;
        status_semantic?: 'success' | 'error' | 'warning' | 'info' | 'processing' | 'neutral';
        
        // TAT metrics
        tat_metrics?: TATMetrics | null;
    };
}

// TAT (Total Approval Time) Metrics
export interface TATMetrics {
    total_elapsed_days: number;  // Total days since submission
    business_days: number;  // Business days only
    days_at_current_stage: number;  // Days pending at current stage
    sla_status: 'on_track' | 'at_risk' | 'breached';  // SLA compliance
    sla_percentage: number;  // Percentage of SLA consumed
    target_days: number;  // SLA target based on priority
    tat_display?: any;  // Display string for TAT
}

export const ApprovalActions = {
    APPROVE: 'approve',
    REJECT: 'reject',
    HOLD: 'hold',
    RELEASE: 'release'
} as const;

export type ApprovalAction = typeof ApprovalActions[keyof typeof ApprovalActions];

/** User-facing toast after an approval workflow action succeeds */
export function getApprovalActionSuccessMessage(action: string | undefined): string {
  const a = (action || '').toLowerCase();
  switch (a) {
    case 'approve':
      return 'Approved successfully';
    case 'reject':
      return 'Rejected successfully';
    case 'hold':
      return 'Put on hold successfully';
    case 'release':
      return 'Released from hold successfully';
    default:
      return 'Action completed successfully';
  }
}

export const ApprovalReasons = {
    MEETING_REQUESTED: 'MEETING_REQUESTED',
    ASKED_FOR_INFORMATION: 'ASKED_FOR_INFORMATION',
    ISSUE_RESOLVED: 'ISSUE_RESOLVED',
    INFORMATION_PROVIDED: 'INFORMATION_PROVIDED',
    REQUIREMENTS_MET: 'REQUIREMENTS_MET',
    OTHER: 'OTHER'
} as const;

export type ApprovalReason = typeof ApprovalReasons[keyof typeof ApprovalReasons];