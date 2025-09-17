/**
 * System-wide permission constants (incremented with missing standard_permissions)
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
    ADMIN: 'system.admin',         // Full system admin access
    SETTINGS: 'system.settings',
    CONFIG: 'system.config',
    AUDIT_LOG: 'system.audit_log',
    AUDIT: 'system.audit',         // (added)
  },

  // CAPEx permissions (general)
  CAPEX: {
    ADMIN: 'capex.admin',
    APPROVE: 'capex.approve',
    READ: 'capex.read',
    CREATE: 'capex.create',
    UPDATE: 'capex.update',
    DELETE: 'capex.delete',
  },

  // ===== Additions from standard_permissions (non-duplicates only) =====

  // Account management
  ACCOUNTS: {
    CREATE: 'account.create',
    READ: 'account.read',
    UPDATE: 'account.update',
    DELETE: 'account.delete',
    ADMIN: 'account.admin',
  },

  // Department management (singular namespace)
  DEPARTMENT: {
    CREATE: 'department.create',
    READ: 'department.read',
    UPDATE: 'department.update',
    DELETE: 'department.delete',
    ADMIN: 'department.admin',
  },

  // User management (singular namespace + subdomains)
  USER: {
    CREATE: 'user.create',
    READ: 'user.read',
    UPDATE: 'user.update',
    DELETE: 'user.delete',
    ADMIN: 'user.admin',

    ROLES_CREATE: 'user.roles.create',
    ROLES_READ: 'user.roles.read',
    ROLES_UPDATE: 'user.roles.update',
    ROLES_DELETE: 'user.roles.delete',

    ACTIVITY_READ: 'user.activity.read',
  },

  // Role management (singular namespace)
  ROLE: {
    CREATE: 'role.create',
    READ: 'role.read',
    UPDATE: 'role.update',
    DELETE: 'role.delete',
    ASSIGN: 'role.assign',
    ADMIN: 'role.admin',
  },

  // Workspace management (singular namespace + granular)
  WORKSPACE: {
    CREATE: 'workspace.create',
    READ: 'workspace.read',
    UPDATE: 'workspace.update',
    DELETE: 'workspace.delete',
    ADMIN: 'workspace.admin',
    INVITE: 'workspace.invite',

    MEMBERS_CREATE: 'workspace.members.create',
    MEMBERS_READ: 'workspace.members.read',
    MEMBERS_UPDATE: 'workspace.members.update',
    MEMBERS_DELETE: 'workspace.members.delete',

    SETTINGS_READ: 'workspace.settings.read',
    SETTINGS_UPDATE: 'workspace.settings.update',

    ACTIVITY_READ: 'workspace.activity.read',
  },

  // Capital Expenditure - Proposals
  CAPEX_PROPOSAL: {
    CREATE: 'capex.proposal.create',
    READ: 'capex.proposal.read',
    READ_ASSIGNED: 'capex.proposal.read_assigned',
    UPDATE: 'capex.proposal.update',
    UPDATE_OWN: 'capex.proposal.update_own',
    SUBMIT: 'capex.proposal.submit',
    DELETE: 'capex.proposal.delete',
    APPROVE: 'capex.proposal.approve',
    REJECT: 'capex.proposal.reject',
    ADMIN: 'capex.proposal.admin',
  },

  // Capital Expenditure - Projects
  CAPEX_PROJECT: {
    CREATE: 'capex.project.create',
    READ: 'capex.project.read',
    UPDATE: 'capex.project.update',
    UPLOAD: 'capex.project.upload', // Upload AOP data
    DELETE: 'capex.project.delete',
    ADMIN: 'capex.project.admin',
  },

  // Approval Management (CapEx)
  CAPEX_APPROVAL: {
    CREATE: 'capex.approval.create',
    READ: 'capex.approval.read',
    UPDATE: 'capex.approval.update',
    DELETE: 'capex.approval.delete',
    APPROVE: 'capex.approval.approve',
    REJECT: 'capex.approval.reject',
    ADMIN: 'capex.approval.admin',
  },

  // Attachment Management (CapEx)
  CAPEX_ATTACHMENT: {
    CREATE: 'capex.attachment.create',
    READ: 'capex.attachment.read',
    UPDATE: 'capex.attachment.update',
    DELETE: 'capex.attachment.delete',
    UPLOAD: 'capex.attachment.upload',
    ADMIN: 'capex.attachment.admin',
  },

  // Workflow management
  WORKFLOW: {
    CREATE: 'workflow.create',
    READ: 'workflow.read',
    EXECUTE: 'workflow.execute',
    APPROVE: 'workflow.approve',
    ADMIN: 'workflow.admin',
  },

  // Knowledge management
  KNOWLEDGE: {
    CREATE: 'knowledge.create',
    READ: 'knowledge.read',
    UPDATE: 'knowledge.update',
    DELETE: 'knowledge.delete',
    PUBLISH: 'knowledge.publish',
    REVIEW: 'knowledge.review',
    ADMIN: 'knowledge.admin',
  },

  // Membership permissions
  MEMBERSHIP: {
    CREATE: 'membership.create',
    READ: 'membership.read',
    UPDATE: 'membership.update',
    DELETE: 'membership.delete',
    ADMIN: 'membership.admin',
  },

  // Budget permissions
  BUDGET: {
    CREATE: 'budget.create',
    READ: 'budget.read',
    UPDATE: 'budget.update',
    DELETE: 'budget.delete',
    APPROVE: 'budget.approve',
    ADMIN: 'budget.admin',
  },

  // Audit permissions (separate from system.audit_log)
  AUDIT: {
    READ: 'audit.read',
    EXPORT: 'audit.export',
    ADMIN: 'audit.admin',
  },

  // Threshold permissions
  THRESHOLD: {
    CREATE: 'threshold.create',
    READ: 'threshold.read',
    UPDATE: 'threshold.update',
    DELETE: 'threshold.delete',
    ADMIN: 'threshold.admin',
  },

  // Telemetry permissions
  TELEMETRY: {
    READ: 'telemetry.read',
    EXPORT: 'telemetry.export',
    ADMIN: 'telemetry.admin',
  },
} as const;

// Type for all permission values
export type Permission =
  typeof PERMISSIONS[keyof typeof PERMISSIONS][keyof typeof PERMISSIONS[keyof typeof PERMISSIONS]];
