/**
 * Approval Matrix Type Definitions (Simplified)
 * 
 * JSON-based approval matrix system - no separate chain/level tables!
 */

// ========== Approval Level (JSON embedded in matrix) ==========

export interface ApprovalLevelData {
  level: number;
  business_role_code: string;
  sla_hours?: number | null;
  can_delegate?: boolean;
  is_parallel?: boolean;
  // Cross-utilization workflow fields
  name?: string;
  step_type?: string;
  resolver?: string;
  when?: string;
  can_edit_allocations?: boolean;  // Allow editing project allocations (cross-util only)
  description?: string;
  note?: string;
}

// ========== Approval Matrix ==========

export interface ApprovalMatrix {
  id: string;
  account_id: string;
  workspace_id?: string | null;
  playbook_id?: string | null;
  name: string;
  description?: string | null;
  conditions: Record<string, any>;
  approval_levels: ApprovalLevelData[];  // JSON array - no FK!
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ========== Request Types ==========

export interface ApprovalMatrixCreateRequest {
  name: string;
  description?: string | null;
  workspace_id?: string | null;
  playbook_id?: string | null;
  conditions: Record<string, any>;
  approval_levels: ApprovalLevelData[];
  priority?: number;
  is_active?: boolean;
}

export interface ApprovalMatrixUpdateRequest {
  name?: string;
  description?: string | null;
  conditions?: Record<string, any>;
  approval_levels?: ApprovalLevelData[];
  priority?: number;
  is_active?: boolean;
}

// ========== Response Types ==========

export interface ApprovalMatrixListResponse {
  items: ApprovalMatrix[];
  total: number;
  page: number;
  page_size: number;
}
