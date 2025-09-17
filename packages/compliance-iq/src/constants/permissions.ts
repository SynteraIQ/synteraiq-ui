/**
 * System-wide permission constants
 */

export const PERMISSIONS = {
  // Role permissions
  ROLES: {
    VIEW: 'roles.view',
    CREATE: 'roles.create',
    EDIT: 'roles.edit',
    DELETE: 'roles.delete',
    MANAGE: 'roles.manage', // Includes all role permissions
  },

  // User permissions
  USERS: {
    VIEW: 'users.view',
    CREATE: 'users.create',
    EDIT: 'users.edit',
    DELETE: 'users.delete',
    INVITE: 'users.invite',
    MANAGE: 'users.manage', // Includes all user permissions
  },

  // Department permissions
  DEPARTMENTS: {
    VIEW: 'departments.view',
    CREATE: 'departments.create',
    EDIT: 'departments.edit',
    DELETE: 'departments.delete',
    MANAGE: 'departments.manage',
  },

  // Workspace permissions
  WORKSPACES: {
    VIEW: 'workspaces.view',
    CREATE: 'workspaces.create',
    EDIT: 'workspaces.edit',
    DELETE: 'workspaces.delete',
    MANAGE: 'workspaces.manage',
  },

  // Compliance permissions
  COMPLIANCE: {
    VIEW: 'compliance.view',
    AUDIT: 'compliance.audit',
    REPORT: 'compliance.report',
    MANAGE: 'compliance.manage',
  },

  // System permissions
  SYSTEM: {
    ADMIN: 'system.admin', // Full system admin access
    SETTINGS: 'system.settings',
    CONFIG: 'system.config',
    AUDIT_LOG: 'system.audit_log',
  },

  // CAPEx permissions
  CAPEX: {
    ADMIN: 'capex.admin',
    APPROVE: 'capex.approve',
    READ: 'capex.read',
    CREATE: 'capex.create',
    UPDATE: 'capex.update',
    DELETE: 'capex.delete',
  },
} as const;

// Type for all permission values
export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS][keyof typeof PERMISSIONS[keyof typeof PERMISSIONS]];