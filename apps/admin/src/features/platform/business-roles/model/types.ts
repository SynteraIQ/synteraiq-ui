/**
 * Business Role Type Definitions
 * 
 * Business roles represent organizational positions (HOD, CFO, etc.)
 * used in approval workflows and cross-utilization
 */

export type BusinessRoleScope = 'account' | 'workspace' | 'department' | 'project';
export type BusinessRoleCategory = 'approval' | 'finance' | 'operations' | 'technical' | 'executive';

export interface BusinessRole {
  id: string;
  account_id: string;
  playbook_id?: string;
  code: string;
  name: string;
  scope: BusinessRoleScope;
  category?: BusinessRoleCategory;
  description?: string;
  user_count?: number;
  created_at: string;
  updated_at: string;
  // Relationships (from joins)
  playbook?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface RoleMap {
  id: string;
  account_id: string;
  workspace_id?: string;
  department_id?: string;
  playbook_id?: string;
  business_role_id: string;
  user_id: string;
  valid_from?: string;
  valid_to?: string;
  is_primary: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Relationships (from joins)
  business_role?: BusinessRole;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

// API Request Types
export interface CreateBusinessRoleInput {
  code: string;
  name: string;
  scope: BusinessRoleScope;
  category?: BusinessRoleCategory;
  description?: string;
  playbook_id?: string;
}

export interface UpdateBusinessRoleInput {
  name?: string;
  description?: string;
  category?: BusinessRoleCategory;
}

export interface CreateRoleMapInput {
  business_role_id: string;
  user_id: string;
  workspace_id?: string;
  department_id?: string;
  playbook_id?: string;
  valid_from?: string;
  valid_to?: string;
  is_primary?: boolean;
  notes?: string;
}

