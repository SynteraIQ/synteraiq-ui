/**
 * Types for permission management
 */

export interface Permission {
  id: string;
  name: string;
  description: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  dependencies: string[];
  excludes: string[];
  implies?: string[];
  warning?: string;
}

export interface PermissionGroup {
  group: string;
  group_key: string;
  description: string;
  icon?: string;
  order: number;
  permissions: Permission[];
}

export interface PermissionsResponse {
  success: boolean;
  data: {
    permissions: PermissionGroup[];
    metadata: {
      total_permissions: number;
      total_groups: number;
      version: string;
      last_updated: string;
    };
  };
}

/**
 * Type for transformed permissions used in RoleForm
 */
export type TransformedPermissions = Record<string, Array<{
  id: string;
  label: string;
  description?: string;
  riskLevel?: string;
}>>;