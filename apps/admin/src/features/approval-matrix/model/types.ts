/**
 * Approval Matrix Type Definitions
 * 
 * Types for generic approval matrix system
 */

export interface ApprovalLevel {
  id: string;
  chain_id: string;
  level_order: number;
  business_role_id: string;
  business_role?: {
    id: string;
    code: string;
    name: string;
    scope: string;
  } | null;
  sla_hours?: number | null;
  can_delegate: boolean;
  is_parallel: boolean;
  created_at: string;
}

export interface ApprovalChain {
  id: string;
  account_id: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  levels: ApprovalLevel[];
  created_at: string;
  updated_at: string;
}

export interface ApprovalMatrix {
  id: string;
  account_id: string;
  workspace_id?: string | null;
  playbook_id?: string | null;
  name: string;
  description?: string | null;
  conditions: Record<string, any>;
  priority: number;
  approval_chain_id: string;
  chain: ApprovalChain;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Request types
export interface ApprovalLevelRequest {
  level_order: number;
  business_role_id: string;
  sla_hours?: number | null;
  can_delegate?: boolean;
  is_parallel?: boolean;
}

export interface ApprovalChainCreateRequest {
  name: string;
  description?: string | null;
  levels: ApprovalLevelRequest[];
}

export interface ApprovalChainUpdateRequest {
  name?: string;
  description?: string | null;
  is_active?: boolean;
}

export interface ApprovalMatrixCreateRequest {
  name: string;
  description?: string | null;
  workspace_id?: string | null;
  playbook_id?: string | null;
  conditions: Record<string, any>;
  approval_chain_id: string;
  priority?: number;
  is_active?: boolean;
}

export interface ApprovalMatrixUpdateRequest {
  name?: string;
  description?: string | null;
  conditions?: Record<string, any>;
  approval_chain_id?: string;
  priority?: number;
  is_active?: boolean;
}

// Response types
export interface ApprovalChainListResponse {
  items: ApprovalChain[];
  total: number;
}

export interface ApprovalMatrixListResponse {
  items: ApprovalMatrix[];
  total: number;
  page: number;
  page_size: number;
}

