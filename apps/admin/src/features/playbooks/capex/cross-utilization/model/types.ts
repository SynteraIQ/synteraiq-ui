/**
 * Cross-Utilization Type Definitions
 * 
 * Types for budget reallocation requests and allocations
 */

export type CrossUtilizationType = 'internal' | 'external';

export type CrossUtilizationStatus =
  | 'draft'
  | 'submitted'
  | 'allocated'
  | 'approved'
  | 'transferred'
  | 'rejected'
  | 'cancelled';

export type EntityType =
  | 'CapExProposal'
  | 'HiringRequest'
  | 'Department'
  | 'Workspace'
  | 'Project';

export interface CrossUtilizationRequest {
  id: string;
  account_id: string;
  workspace_id: string;
  playbook_id: string;
  triggering_entity_type: EntityType;
  triggering_entity_id: string;
  requesting_entity_type: EntityType;
  requesting_entity_id: string;
  type: CrossUtilizationType;
  requested_amount: number;
  requested_amount_abs?: number;
  requested_amount_display_value?: number;
  requested_amount_currency_unit?: string;
  total_allocated: number;
  total_allocated_abs?: number;
  total_allocated_display_value?: number;
  total_allocated_currency_unit?: string;
  justification: string;
  status: CrossUtilizationStatus;
  initiated_by: string;
  created_at: string;
  updated_at: string;
  // Relationships (optional, from joins)
  initiator?: {
    id: string;
    name: string;
    email: string;
  };
  triggering_entity_name?: string;
  requesting_entity_name?: string;
}

export interface CrossUtilizationAllocation {
  id: string;
  request_id: string;
  donor_budget_id: string;
  allocated_amount: number;
  allocated_amount_abs?: number;
  allocated_amount_display_value?: number;
  allocated_amount_currency_unit?: string;
  status: 'draft' | 'allocated' | 'transferred';
  allocated_by: string;
  donor_name: string;
  donor_code: string;
  donor_available_budget: number;
  donor_available_budget_abs?: number;
  donor_available_budget_display_value?: number;
  donor_available_budget_currency_unit?: string;
  created_at: string;
  updated_at: string;
  // Relationships (optional, from joins)
  allocator?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface BudgetAllocation {
  id: string;
  account_id: string;
  workspace_id?: string;
  department_id?: string;
  entity_type: string;
  entity_id: string;
  entity_name: string;
  entity_code: string;
  budget_type: 'capex' | 'opex' | 'revenue' | 'reserve';
  allocated_amount: number;
  spent_amount: number;
  available_amount: number;
  year: number;
  status: 'draft' | 'allocated' | 'locked' | 'closed';
  created_at: string;
  updated_at: string;
}

// API Request Types
export interface CreateCrossUtilRequestInput {
  workspace_id: string;
  playbook_id: string;
  triggering_entity_type: EntityType;
  triggering_entity_id: string;
  requesting_entity_type: EntityType;
  requesting_entity_id: string;
  type: CrossUtilizationType;
  requested_amount: number;
  justification: string;
}

export interface AllocateBudgetsInput {
  allocations: {
    donor_budget_id: string;
    allocated_amount: number;
  }[];
}

export interface TransferBudgetInput {
  approved_by: string;
  comments?: string;
}

// API Response Types
export interface CrossUtilRequestResponse {
  request: CrossUtilizationRequest;
  allocations: CrossUtilizationAllocation[];
}

export interface CrossUtilListResponse {
  requests: CrossUtilizationRequest[];
  total: number;
  page: number;
  page_size: number;
}

// Filter Types
export interface CrossUtilFilters {
  status?: CrossUtilizationStatus;
  type?: CrossUtilizationType;
  playbook_id?: string;
  workspace_id?: string;
  search?: string;  // Search by entity name, ID
  page?: number;
  page_size?: number;
}

export interface AvailableBudgetsFilters {
  workspace_id: string;
  department_id?: string;
  budget_type?: 'capex' | 'opex' | 'revenue' | 'reserve';
  min_available?: number;
}

// Available Projects for Cross-Utilization
export interface AvailableProject {
  id: string;
  project_name: string;
  project_no: string;
  department_id: string;
  department_name?: string;
  available_budget: number;
  allocated_budget: number;
  reserved_budget: number;
  // Display fields from mapper
  available_budget_display?: string;
  allocated_budget_display?: string;
  reserved_budget_display?: string;
}

export interface AvailableProjectsFilters {
  department_id?: string;
  fiscal_year: number;
  min_available?: number;
}

