/**
 * Mock data for RBAC feature
 * Centralized mock data for users, roles, and permissions
 */

import { User, Role } from './types';

// Mock users data matching organizational structure
export const mockUsers: User[] = [
  {
    id: 'user-ceo-001',
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@company.com',
    employee_id: 'EMP001',
    department: 'Executive',
    role_id: 'role-ceo',
    role_name: 'CEO',
    status: 'active',
    designation: 'Chief Executive Officer',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-15T10:30:00Z',
    last_login: '2024-01-15T09:15:00Z'
  },
  {
    id: 'user-dy-ceo-001',
    name: 'Priya Sharma',
    email: 'priya.sharma@company.com',
    employee_id: 'EMP002',
    department: 'Executive',
    role_id: 'role-dy-ceo',
    role_name: 'Deputy CEO',
    status: 'active',
    designation: 'Deputy Chief Executive Officer',
    manager_id: 'user-ceo-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-14T16:45:00Z',
    last_login: '2024-01-14T14:30:00Z'
  },
  {
    id: 'user-gm-fin-001',
    name: 'Amit Patel',
    email: 'amit.patel@company.com',
    employee_id: 'EMP010',
    department: 'Finance',
    role_id: 'role-gm-vp-evp',
    role_name: 'GM/VP/EVP',
    status: 'active',
    designation: 'General Manager - Finance',
    manager_id: 'user-dy-ceo-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-13T11:20:00Z',
    last_login: '2024-01-13T08:45:00Z'
  },
  {
    id: 'user-gm-it-001',
    name: 'Sneha Singh',
    email: 'sneha.singh@company.com',
    employee_id: 'EMP011',
    department: 'IT',
    role_id: 'role-gm-vp-evp',
    role_name: 'GM/VP/EVP',
    status: 'active',
    designation: 'General Manager - IT',
    manager_id: 'user-dy-ceo-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-12T15:10:00Z',
    last_login: '2024-01-12T13:22:00Z'
  },
  {
    id: 'user-spg-001',
    name: 'Vikram Joshi',
    email: 'vikram.joshi@company.com',
    employee_id: 'EMP020',
    department: 'SPG',
    role_id: 'role-spg-admin',
    role_name: 'SPG Team/Assistant Admin',
    status: 'active',
    designation: 'SPG Executive',
    manager_id: 'user-gm-fin-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-15T12:00:00Z',
    last_login: '2024-01-15T11:30:00Z'
  },
  {
    id: 'user-spg-002',
    name: 'Kavya Reddy',
    email: 'kavya.reddy@company.com',
    employee_id: 'EMP021',
    department: 'SPG',
    role_id: 'role-spg-admin',
    role_name: 'SPG Team/Assistant Admin',
    status: 'active',
    designation: 'Assistant SPG Manager',
    manager_id: 'user-spg-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-14T17:30:00Z',
    last_login: '2024-01-14T16:45:00Z'
  },
  {
    id: 'user-init-fin-001',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@company.com',
    employee_id: 'EMP030',
    department: 'Finance',
    role_id: 'role-initiator',
    role_name: 'Initiator (Department)',
    status: 'active',
    designation: 'Finance Executive',
    manager_id: 'user-gm-fin-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-13T14:15:00Z',
    last_login: '2024-01-13T13:30:00Z'
  },
  {
    id: 'user-init-it-001',
    name: 'Rahul Verma',
    email: 'rahul.verma@company.com',
    employee_id: 'EMP031',
    department: 'IT',
    role_id: 'role-initiator',
    role_name: 'Initiator (Department)',
    status: 'active',
    designation: 'IT Executive',
    manager_id: 'user-gm-it-001',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-12T09:45:00Z',
    last_login: '2024-01-12T08:20:00Z'
  },
  {
    id: 'user-sysadmin-001',
    name: 'Admin User',
    email: 'admin@company.com',
    employee_id: 'ADMIN001',
    department: 'IT',
    role_id: 'role-system-admin',
    role_name: 'System Administrator',
    status: 'active',
    designation: 'System Administrator',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-15T18:00:00Z',
    last_login: '2024-01-15T17:45:00Z'
  }
];

// Mock roles data
export const mockRoles: Role[] = [
  {
    id: 'role-spg-admin',
    name: 'SPG Team/Assistant Admin',
    description: 'SPG team members with full AOP and proposal management access',
    category: 'admin',
    hierarchy_level: 5,
    is_system_role: false,
    permissions: [
      {
        id: 'perm-spg-aop',
        module: 'aop_management',
        resource: 'aop_projects',
        action: 'create',
        access_level: 'full',
        description: 'Full access to AOP management'
      },
      {
        id: 'perm-spg-proposal',
        module: 'proposal_management',
        resource: 'proposals',
        action: 'create',
        access_level: 'full',
        description: 'Full access to proposal management'
      },
      {
        id: 'perm-spg-user',
        module: 'user_management',
        resource: 'users',
        action: 'create',
        access_level: 'full',
        description: 'User management access'
      }
    ],
    user_count: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-initiator',
    name: 'Initiator (Department)',
    description: 'Department employees who can create and submit proposals',
    category: 'operational',
    hierarchy_level: 4,
    is_system_role: false,
    permissions: [
      {
        id: 'perm-init-aop-read',
        module: 'aop_management',
        resource: 'aop_projects',
        action: 'read',
        access_level: 'view_only',
        description: 'View AOP projects'
      },
      {
        id: 'perm-init-proposal',
        module: 'proposal_management',
        resource: 'proposals',
        action: 'create',
        access_level: 'own_only',
        description: 'Create and edit own proposals'
      }
    ],
    user_count: 25,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-gm-vp-evp',
    name: 'GM/VP/EVP',
    description: 'General Manager, Vice President, Executive Vice President',
    category: 'management',
    hierarchy_level: 3,
    is_system_role: false,
    permissions: [
      {
        id: 'perm-gm-aop-read',
        module: 'aop_management',
        resource: 'aop_projects',
        action: 'read',
        access_level: 'view_only',
        description: 'View AOP projects'
      },
      {
        id: 'perm-gm-proposal-read',
        module: 'proposal_management',
        resource: 'proposals',
        action: 'read',
        access_level: 'department_only',
        description: 'View department proposals'
      },
      {
        id: 'perm-gm-approve',
        module: 'approval_management',
        resource: 'approvals',
        action: 'approve',
        access_level: 'limited',
        description: 'Approve proposals within authority'
      }
    ],
    user_count: 8,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-dy-ceo',
    name: 'Deputy CEO',
    description: 'Deputy Chief Executive Officer',
    category: 'executive',
    hierarchy_level: 2,
    is_system_role: false,
    permissions: [
      {
        id: 'perm-dceo-aop-read',
        module: 'aop_management',
        resource: 'aop_projects',
        action: 'read',
        access_level: 'view_only',
        description: 'View all AOP projects'
      },
      {
        id: 'perm-dceo-proposal-read',
        module: 'proposal_management',
        resource: 'proposals',
        action: 'read',
        access_level: 'full',
        description: 'View all proposals'
      },
      {
        id: 'perm-dceo-approve',
        module: 'approval_management',
        resource: 'approvals',
        action: 'approve',
        access_level: 'full',
        description: 'Approve high-value proposals'
      }
    ],
    user_count: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-ceo',
    name: 'CEO',
    description: 'Chief Executive Officer - Final approval authority',
    category: 'executive',
    hierarchy_level: 1,
    is_system_role: false,
    permissions: [
      {
        id: 'perm-ceo-all',
        module: 'approval_management',
        resource: 'approvals',
        action: 'approve',
        access_level: 'full',
        description: 'Final approval authority for all proposals'
      }
    ],
    user_count: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: 'role-system-admin',
    name: 'System Admin (IT)',
    description: 'IT system administrators with user management access',
    category: 'admin',
    hierarchy_level: 5,
    is_system_role: true,
    permissions: [
      {
        id: 'perm-sysadmin-user',
        module: 'user_management',
        resource: 'users',
        action: 'create',
        access_level: 'full',
        description: 'Full user management access'
      },
      {
        id: 'perm-sysadmin-audit',
        module: 'audit_logs',
        resource: 'logs',
        action: 'read',
        access_level: 'full',
        description: 'View all audit logs'
      }
    ],
    user_count: 3,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

// Permission categories for UI
export const mockPermissionCategories = {
  'aop_management': {
    name: 'AOP Management',
    permissions: ['create', 'read', 'update', 'delete', 'approve', 'export', 'view_audit_trail']
  },
  'proposal_management': {
    name: 'Proposal Management', 
    permissions: ['create', 'read', 'update', 'delete', 'submit', 'export', 'view_audit_trail']
  },
  'approval_management': {
    name: 'Approval Management',
    permissions: ['read', 'approve', 'reject', 'hold', 'view_audit_trail']
  },
  'workflow_management': {
    name: 'Workflow Management',
    permissions: ['read', 'view_audit_trail']
  },
  'user_management': {
    name: 'User Management',
    permissions: ['create', 'read', 'update', 'delete']
  }
};