/**
 * Approval Matrix Type Definitions (Simplified)
 * 
 * JSON-based approval matrix system - no separate chain/level tables!
 */

// ========== Approval Level (JSON embedded in matrix) ==========

export interface ApprovalLevelData {
  level: number;
  business_role_id: string;
  business_role_code?: string;
  name?: string;
  description?: string;
  sla_hours?: number | null;
  can_delegate?: boolean;
  resolver?: string;
  when?: string;
  approval_requirement?: 'any' | 'all';
  // can_edit_allocations removed - auto-determined by backend based on resolver='source' and level=0
}

export type ApprovalMatrixCategory = 'budgeted' | 'unbudgeted';

export interface ApprovalMatrixConditions {
  amount_min: number;
  amount_max?: number | null;
  category: ApprovalMatrixCategory;
  requires_cross_util?: boolean;
  cross_util_type?: 'internal' | 'external';
  department_id?: string | null;
  priority?: string | null;
  [key: string]: any; // Allow backend extensions during transition
}

// ========== Approval Matrix ==========

export interface ApprovalMatrix {
  id: string;
  account_id: string;
  workspace_id?: string | null;
  playbook_id?: string | null;
  name: string;
  description?: string | null;
  conditions: ApprovalMatrixConditions;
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
  conditions: ApprovalMatrixConditions;
  approval_levels: ApprovalLevelData[];
  priority?: number;
  is_active?: boolean;
}

export interface ApprovalMatrixUpdateRequest {
  name?: string;
  description?: string | null;
  conditions?: ApprovalMatrixConditions;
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
