export interface GetProposalsItem {
    id: string;
    proposal_no: string;
    name: string;
    justification?: string;
    payback_roi?: string;
    category: 'unbudgeted' | 'budgeted' | string; // Add other possible values as needed
    status: 'draft' | 'submitted' | 'approved' | 'rejected' | string; // Add other possible statuses
    priority: 'low' | 'medium' | 'high' | string; // Add other priority levels if needed
    workspace_name?: string | null;  // Backend sends workspace_name
    department_name?: string | null;  // Keep for backward compatibility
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
    workflow_instance_id: string | null;
    cost_breakdown?: Record<string, Record<string, number>>;
}

export interface GetCapexProposalsParams {
    id?: string;
    page?: number;
    pageSize?: number;
    status?: string;
    search?: string;
}

export interface GetCapexProposalsResponse {
    items: GetProposalsItem[];  // Changed from proposals to items to match backend
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
    has_next?: boolean;
    has_prev?: boolean;
}

export interface GetSingleCapexProposalResponse extends GetProposalsItem {}
    
export interface GetSingleCapexProposalParams {
    id: string;
}