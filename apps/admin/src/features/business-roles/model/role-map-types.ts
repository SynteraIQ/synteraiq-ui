/**
 * RoleMap Type Definitions
 * 
 * Types for assigning users to business roles
 */

export interface RoleMap {
  id: string;
  account_id: string;
  workspace_id?: string | null;
  department_id?: string | null;
  playbook_id?: string | null;
  business_role_id: string;
  user_id: string;
  valid_from?: string | null;
  valid_to?: string | null;
  is_primary: boolean;
  notes?: string | null;
  created_at: string;
  
  // Populated from join
  user?: {
    id: string;
    full_name: string;
    email: string;
  };
  
  business_role?: {
    id: string;
    code: string;
    name: string;
  };
}

export interface RoleMapAssignRequest {
  business_role_id: string;
  user_id: string;
  workspace_id?: string | null;
  department_id?: string | null;
  playbook_id?: string | null;
  is_primary?: boolean;
  notes?: string | null;
}

