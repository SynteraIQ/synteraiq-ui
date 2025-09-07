export interface ComplianceModule {
  id: string;
  title: string;
  description: string;
  icon: string;
  href: string;
  status: 'Active' | 'Coming Soon' | 'Disabled';
  available: boolean;
  adminOnly: boolean;
}

export interface Policy {
  id: string;
  title: string;
  category: string;
  description: string;
  status: 'active' | 'pending_review' | 'draft' | 'archived';
  version: string;
  lastReviewed: string;
  nextReview: string;
  owner: string;
  approvedBy: string;
  affectedUsers: number;
  canEdit: boolean;
}

export interface ComplianceUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  status: 'active' | 'invited' | 'suspended';
  lastLogin?: string;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  module: string;
  action: string;
  resource?: string;
  description: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  parentId?: string;
  userCount: number;
  createdAt: string;
}

export interface ComplianceStats {
  totalPolicies: number;
  activePolicies: number;
  pendingReviews: number;
  totalUsers: number;
  totalRoles: number;
  totalDepartments: number;
}

// API Response Types
export interface GetComplianceModulesResponse {
  modules: ComplianceModule[];
}

export interface GetPoliciesResponse {
  policies: Policy[];
  total: number;
  page: number;
  limit: number;
}

export interface GetUsersResponse {
  users: ComplianceUser[];
  total: number;
  page: number;
  limit: number;
}

export interface GetRolesResponse {
  roles: Role[];
  total: number;
}

export interface GetPermissionsResponse {
  permissions: Permission[];
}

export interface GetDepartmentsResponse {
  departments: Department[];
}

export interface GetComplianceStatsResponse {
  stats: ComplianceStats;
}

// API Request Types
export interface CreatePolicyRequest {
  title: string;
  category: string;
  description: string;
  content?: string;
}

export interface UpdatePolicyRequest {
  title?: string;
  category?: string;
  description?: string;
  content?: string;
  status?: Policy['status'];
}

export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  departmentId?: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  roles?: string[];
  departmentId?: string;
  status?: ComplianceUser['status'];
}

export interface CreateRoleRequest {
  name: string;
  description: string;
  permissions: string[];
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  permissions?: string[];
}