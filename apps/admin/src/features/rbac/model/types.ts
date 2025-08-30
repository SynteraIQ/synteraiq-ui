// RBAC System Types based on organizational structure and permissions matrix

export interface User {
  id: string;
  name: string;
  email: string;
  employee_id?: string;
  department: string;
  role_id: string;
  role_name: string;
  status: 'active' | 'inactive' | 'pending';
  created_at: string;
  updated_at: string;
  last_login?: string;
  created_by?: string;
  // Additional user metadata
  phone?: string;
  manager_id?: string;
  designation?: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  category: 'executive' | 'management' | 'operational' | 'admin';
  hierarchy_level: number; // 1-5, where 1 is highest (CEO)
  is_system_role: boolean;
  permissions: Permission[];
  user_count: number;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface Permission {
  id: string;
  module: ModuleType;
  resource: string;
  action: ActionType;
  access_level: AccessLevel;
  conditions?: PermissionCondition[];
  description: string;
}

// Core system modules
export type ModuleType = 
  | 'aop_management' 
  | 'proposal_management' 
  | 'approval_management' 
  | 'workflow_management' 
  | 'user_management'
  | 'analytics'
  | 'audit_logs';

// Permission actions
export type ActionType = 
  | 'create' 
  | 'read' 
  | 'update' 
  | 'delete' 
  | 'export' 
  | 'approve' 
  | 'reject' 
  | 'hold' 
  | 'submit'
  | 'upload'
  | 'view_audit_trail';

// Access levels
export type AccessLevel = 
  | 'full' 
  | 'department_only' 
  | 'own_only' 
  | 'view_only' 
  | 'limited' 
  | 'none';

// Permission conditions for context-based access
export interface PermissionCondition {
  type: 'department' | 'amount_limit' | 'status' | 'ownership' | 'approval_level';
  operator: 'equals' | 'not_equals' | 'less_than' | 'greater_than' | 'in' | 'not_in';
  value: string | number | string[] | number[];
  description: string;
}

// Pre-defined role templates based on the matrix
export const ROLE_TEMPLATES = {
  SPG_ADMIN: {
    name: 'SPG Team/Assistant Admin',
    category: 'admin' as const,
    hierarchy_level: 5,
    permissions: {
      aop_management: { access_level: 'full', actions: ['create', 'read', 'update', 'delete', 'upload', 'export', 'view_audit_trail'] },
      proposal_management: { access_level: 'full', actions: ['create', 'read', 'update', 'delete', 'upload', 'export', 'view_audit_trail'] },
      approval_management: { access_level: 'none', actions: [] },
      workflow_management: { access_level: 'none', actions: [] },
      user_management: { access_level: 'full', actions: ['create', 'read', 'update', 'delete'] }
    }
  },
  INITIATOR: {
    name: 'Initiator (Department)',
    category: 'operational' as const,
    hierarchy_level: 4,
    permissions: {
      aop_management: { access_level: 'view_only', conditions: [{ type: 'department', operator: 'equals', value: 'user.department' }] },
      proposal_management: { access_level: 'full', actions: ['create', 'read', 'update', 'submit'], conditions: [{ type: 'ownership', operator: 'equals', value: 'user.id' }] },
      approval_management: { access_level: 'limited', actions: ['read'], conditions: [{ type: 'ownership', operator: 'equals', value: 'user.id' }] },
      workflow_management: { access_level: 'none', actions: [] },
      user_management: { access_level: 'none', actions: [] }
    }
  },
  GM_VP_EVP: {
    name: 'GM/VP/EVP',
    category: 'management' as const,
    hierarchy_level: 3,
    permissions: {
      aop_management: { access_level: 'view_only', actions: ['read'] },
      proposal_management: { access_level: 'department_only', actions: ['read'], conditions: [{ type: 'department', operator: 'equals', value: 'user.department' }] },
      approval_management: { access_level: 'full', actions: ['approve', 'reject', 'hold'], conditions: [{ type: 'approval_level', operator: 'in', value: ['L1', 'L2', 'L3'] }] },
      workflow_management: { access_level: 'none', actions: [] },
      user_management: { access_level: 'none', actions: [] }
    }
  },
  DY_CEO: {
    name: 'Deputy CEO',
    category: 'executive' as const,
    hierarchy_level: 2,
    permissions: {
      aop_management: { access_level: 'view_only', actions: ['read'] },
      proposal_management: { access_level: 'full', actions: ['read'] },
      approval_management: { access_level: 'full', actions: ['approve', 'reject', 'hold'], conditions: [{ type: 'amount_limit', operator: 'greater_than', value: 2000000 }] },
      workflow_management: { access_level: 'view_only', actions: ['view_audit_trail'] },
      user_management: { access_level: 'none', actions: [] }
    }
  },
  CEO: {
    name: 'CEO',
    category: 'executive' as const,
    hierarchy_level: 1,
    permissions: {
      aop_management: { access_level: 'view_only', actions: ['read'] },
      proposal_management: { access_level: 'full', actions: ['read'] },
      approval_management: { access_level: 'full', actions: ['approve', 'reject', 'hold'] }, // Final approval for >20L
      workflow_management: { access_level: 'view_only', actions: ['view_audit_trail'] },
      user_management: { access_level: 'none', actions: [] }
    }
  },
  SYSTEM_ADMIN: {
    name: 'System Admin (IT)',
    category: 'admin' as const,
    hierarchy_level: 5,
    permissions: {
      aop_management: { access_level: 'view_only', actions: ['view_audit_trail'] },
      proposal_management: { access_level: 'view_only', actions: ['view_audit_trail'] },
      approval_management: { access_level: 'view_only', actions: ['view_audit_trail'] },
      workflow_management: { access_level: 'view_only', actions: ['view_audit_trail'] },
      user_management: { access_level: 'full', actions: ['create', 'read', 'update', 'delete'] }
    }
  }
} as const;

// Department mapping
export interface Department {
  id: string;
  name: string;
  code: string;
  manager_id?: string;
  parent_department_id?: string;
  is_active: boolean;
}

// Approval workflow integration
export interface ApprovalMatrix {
  id: string;
  role_id: string;
  min_amount: number;
  max_amount: number;
  department_restriction: boolean;
  requires_meeting: boolean;
  auto_escalation_days: number;
  parallel_approval: boolean;
  order_sequence: number;
}

// Audit trail for RBAC changes
export interface RBACAutditLog {
  id: string;
  action: 'role_created' | 'role_updated' | 'role_deleted' | 'user_role_changed' | 'permission_modified';
  entity_type: 'user' | 'role' | 'permission';
  entity_id: string;
  changes: Record<string, { old_value: unknown; new_value: unknown }>;
  performed_by: string;
  performed_at: string;
  reason?: string;
  ip_address?: string;
}

// API request/response types
export interface CreateUserRequest {
  name: string;
  email: string;
  employee_id?: string;
  department: string;
  role_id: string;
  phone?: string;
  designation?: string;
  manager_id?: string;
}

export interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string;
  status?: 'active' | 'inactive';
}

export interface CreateRoleRequest {
  name: string;
  description: string;
  category: Role['category'];
  permissions: Permission[];
  hierarchy_level: number;
}

export interface UpdateRoleRequest extends Partial<CreateRoleRequest> {
  id: string;
}

// Permission check utilities
export interface PermissionCheckRequest {
  user_id: string;
  module: ModuleType;
  resource: string;
  action: ActionType;
  context?: Record<string, any>; // For contextual permissions
}

export interface PermissionCheckResponse {
  allowed: boolean;
  reason?: string;
  conditions?: PermissionCondition[];
}

// Bulk operations
export interface BulkUserOperation {
  action: 'activate' | 'deactivate' | 'change_role' | 'change_department';
  user_ids: string[];
  new_role_id?: string;
  new_department?: string;
  reason: string;
}

// Role assignment with effective dates
export interface UserRoleAssignment {
  id: string;
  user_id: string;
  role_id: string;
  assigned_by: string;
  assigned_at: string;
  effective_from: string;
  effective_until?: string;
  is_temporary: boolean;
  reason?: string;
}