/**
 * ProposalFullDetails Types
 *
 * Comprehensive proposal details component types.
 * Used by both list page sidebar and chat dynamic components.
 */

export interface CrossUtilSelection {
  amount: number;
  project_id: string;
  project_name: string;
  amount_display?: string;
  /** Contributing (donor) department id when present in current_selections */
  department_id?: string | null;
  /** Contributing (donor) department name when present in current_selections */
  department_name?: string | null;
  department_code?: string | null;
}

export interface ProposalFullDetailsRecord {
  // Core identifiers
  id: string;
  proposal_no?: string | null;
  name?: string | null;
  description?: string | null;
  justification?: string | null;
  payback_roi?: string | null;
  notes_for_approval?: string | null;

  // Status & Priority
  status?: string | null;
  status_display?: string | null;
  status_semantic?: string | null;
  priority?: string | null;
  priority_display?: string | null;
  priority_semantic?: string | null;

  // Category
  category?: string | null;
  category_label?: string | null;
  is_budgeted?: boolean;

  // Organization
  department_id?: string | null;
  department_name?: string | null;
  department_names?: string[];
  aop_project_id?: string | null;
  aop_project_name?: string | null;
  fiscal_year?: number | null;
  fiscal_year_display?: string | null;

  // Financial Data - Budget Requested
  amount?: number | string | null;
  amount_display?: string | null;
  amount_display_full?: string | null;
  total_cost_display?: string | null;
  currency?: string | null;

  // Total Budget (from AOP Project or input)
  total_budget?: number | null;
  total_budget_display?: string | null;
  total_budget_abs?: number | null;
  total_budget_display_value?: number | null;
  total_budget_currency_unit?: string | null;

  // Budget Allocation
  budget_available?: number | null;
  budget_available_display?: string | null;
  budget_allocated?: number | null;
  budget_allocated_display?: string | null;
  budget_reserved?: number | null;
  budget_reserved_display?: string | null;

  // Cross-Utilization
  cross_util_type?: string | null;
  cross_util_initiator_selections?: CrossUtilSelection[] | null;

  // Project Management
  pm_name?: string | null;
  proposed_start_date?: string | null;
  proposed_start_date_display?: string | null;
  proposed_end_date?: string | null;
  proposed_end_date_display?: string | null;

  // People
  submitted_by?: string | null;
  submitted_by_name?: string | null;
  requester_name?: string | null;
  approver_name?: string | null;

  // Dates
  created_at?: string | null;
  created_at_display?: string | null;
  created_at_relative?: string | null;
  updated_at?: string | null;
  updated_at_display?: string | null;
  updated_at_relative?: string | null;
  submitted_at?: string | null;
  submitted_at_display?: string | null;
  approved_at?: string | null;
  approved_at_display?: string | null;

  // Workflow
  workflow_run_id?: string | null;
  current_step_name?: string | null;

  // Metrics
  tat_display?: string | null;
  submission_count?: number;

  // Flags
  has_attachments?: boolean;
  attachment_count?: number;
  is_editable?: boolean;
  is_locked?: boolean;
  is_urgent?: boolean;
  has_notes?: boolean;

  // Attachments (when included)
  attachments?: Array<{
    id: string;
    name: string;
    file_type?: string;
    file_size?: number;
  }>;

  // Approval/Rejection
  approval_notes?: string | null;
  rejection_reason?: string | null;

  // Allow additional fields
  [key: string]: unknown;
}

export interface ProposalFullDetailsProps {
  /** Proposal data - can be passed directly or fetched */
  data: ProposalFullDetailsRecord;

  /** Optional CSS class */
  className?: string;

  /** Playbook slug for API calls */
  playbookSlug?: string;
}
