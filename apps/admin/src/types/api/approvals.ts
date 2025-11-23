/**
 * Approval Types
 * 
 * These types should match the backend API responses.
 * Once OpenAPI generation is working, these will be auto-generated.
 */

import { ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";

// Status options from backend
export interface StatusOption {
  value: string;
  label: string;
  count: number;
}

// Time range option
export interface TimeRangeOption {
  value: string;
  label: string;
}

// Approvals metadata response
export interface ApprovalsMetadata {
  departments: string[];
  statuses: StatusOption[];
  stages: string[];
  time_ranges: TimeRangeOption[];
  summary: {
    total_approvals: number;
    total_requested: number;
    total_available: number;
    avg_days_pending: number;
  };
}

// Individual approval item
export interface Approval {
  id: string;
  proposal_id: string;
  project_name: string;
  department: string;
  amount: number;
  budget_available: number;
  status: ProposalStatus;
  current_stage: string;
  days_pending: number;
  created_at: string;
  updated_at?: string;
  approved_by?: string;
  rejected_by?: string;
  comments?: string[];
}

// Approvals list response
export interface ApprovalsListResponse {
  items: Approval[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Approval action request
export interface ApprovalActionRequest {
  action: 'approve' | 'reject' | 'hold';
  comment?: string;
  next_approver?: string;
}

// Approval action response
export interface ApprovalActionResponse {
  success: boolean;
  message: string;
  approval: Approval;
}