/**
 * Approval Threshold Type Definitions
 * 
 * Types for approval threshold management
 */

export interface ApprovalThreshold {
  id: string;
  account_id: string;
  workspace_id: string;
  playbook_id?: string | null;
  min_amount: number;
  max_amount?: number | null;
  approval_role: string;
  approval_level: number;
  approval_title: string;
  description?: string | null;
  auto_approve_below?: number | null;
  skip_if_budgeted: boolean;
  skip_if_recurring: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  amount_range_display?: string | null;
}

export interface ApprovalThresholdCreateRequest {
  workspace_id: string;
  playbook_id?: string | null;
  min_amount: number;
  max_amount?: number | null;
  approval_role: string;
  approval_level: number;
  approval_title: string;
  description?: string | null;
  auto_approve_below?: number | null;
  skip_if_budgeted: boolean;
  skip_if_recurring: boolean;
  is_active: boolean;
}

export interface ApprovalThresholdUpdateRequest {
  min_amount?: number;
  max_amount?: number | null;
  approval_role?: string;
  approval_level?: number;
  approval_title?: string;
  description?: string | null;
  auto_approve_below?: number | null;
  skip_if_budgeted?: boolean;
  skip_if_recurring?: boolean;
  is_active?: boolean;
}

export interface ApprovalThresholdListResponse {
  items: ApprovalThreshold[];
  total: number;
  page: number;
  page_size: number;
}

export interface ApprovalThresholdFilters {
  workspace_id: string;
  playbook_id?: string | null;
  is_active?: boolean | null;
  page?: number;
  page_size?: number;
}

