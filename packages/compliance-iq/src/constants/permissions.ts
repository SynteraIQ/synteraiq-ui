/**
 * System-wide permission constants (incremented with missing standard_permissions)
 */

export const PERMISSIONS = {
  // Role permissions
  ROLES: {
    READ: 'roles.read',
    CREATE: 'roles.create',
    EDIT: 'roles.edit',
    DELETE: 'roles.delete',
    MANAGE: 'roles.manage', // Includes all role permissions
  },

  // Policy permissions
  POLICIES: {
    READ: 'policies.read',
    CREATE: 'policies.create',
    EDIT: 'policies.edit',
    DELETE: 'policies.delete',
    MANAGE: 'policies.manage', // Includes all policy permissions
  },

  // User permissions
  USERS: {
    READ: 'users.read',
    CREATE: 'users.create',
    EDIT: 'users.edit',
    DELETE: 'users.delete',
    INVITE: 'users.invite',
    MANAGE: 'users.manage', // Includes all user permissions
  },

  // Department permissions
  DEPARTMENTS: {
    READ: 'departments.read',
    CREATE: 'departments.create',
    EDIT: 'departments.edit',
    DELETE: 'departments.delete',
    MANAGE: 'departments.manage',
  },

  // Workspace permissions
  WORKSPACES: {
    READ: 'workspaces.read',
    CREATE: 'workspaces.create',
    EDIT: 'workspaces.edit',
    DELETE: 'workspaces.delete',
    MANAGE: 'workspaces.manage',
  },

  // Compliance permissions
  COMPLIANCE: {
    READ: 'compliance.read',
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
    EDIT: 'capex.edit',
    DELETE: 'capex.delete',
  },

  // ===== Additions from standard_permissions (non-duplicates only) =====

  // Account management
  ACCOUNTS: {
    CREATE: 'account.create',
    READ: 'account.read',
    EDIT: 'account.edit',
    DELETE: 'account.delete',
    ADMIN: 'account.admin',
  },

  // Department management (singular namespace)
  DEPARTMENT: {
    CREATE: 'department.create',
    READ: 'department.read',
    EDIT: 'department.edit',
    DELETE: 'department.delete',
    ADMIN: 'department.admin',
  },


  // Role management (singular namespace)
  ROLE: {
    CREATE: 'role.create',
    READ: 'role.read',
    EDIT: 'role.edit',
    DELETE: 'role.delete',
    ASSIGN: 'role.assign',
    ADMIN: 'role.admin',
  },

  // Workspace management (singular namespace + granular)
  WORKSPACE: {
    CREATE: 'workspace.create',
    READ: 'workspace.read',
    EDIT: 'workspace.edit',
    DELETE: 'workspace.delete',
    ADMIN: 'workspace.admin',
    INVITE: 'workspace.invite',

    MEMBERS_CREATE: 'workspace.members.create',
    MEMBERS_READ: 'workspace.members.read',
    MEMBERS_EDIT: 'workspace.members.edit',
    MEMBERS_DELETE: 'workspace.members.delete',

    SETTINGS_READ: 'workspace.settings.read',
    SETTINGS_EDIT: 'workspace.settings.edit',

    ACTIVITY_READ: 'workspace.activity.read',
  },

  // Capital Expenditure - Proposals
  CAPEX_PROPOSAL: {
    CREATE: 'capex.proposal.create',
    READ: 'capex.proposal.read',
    READ_ASSIGNED: 'capex.proposal.read_assigned',
    EDIT: 'capex.proposal.edit',
    EDIT_OWN: 'capex.proposal.edit_own',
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
    EDIT: 'capex.project.edit',
    UPLOAD: 'capex.project.upload', // Upload AOP data
    DELETE: 'capex.project.delete',
    ADMIN: 'capex.project.admin',
  },

  // Approval Management (CapEx)
  CAPEX_APPROVAL: {
    CREATE: 'capex.approval.create',
    READ: 'capex.approval.read',
    EDIT: 'capex.approval.edit',
    DELETE: 'capex.approval.delete',
    APPROVE: 'capex.approval.approve',
    REJECT: 'capex.approval.reject',
    HOLD: 'capex.approval.hold',
    RELEASE: 'capex.approval.release',
    ADMIN: 'capex.approval.admin',
  },

  // Attachment Management (CapEx)
  CAPEX_ATTACHMENT: {
    CREATE: 'capex.attachment.create',
    READ: 'capex.attachment.read',
    EDIT: 'capex.attachment.edit',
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
    EDIT: 'knowledge.edit',
    DELETE: 'knowledge.delete',
    PUBLISH: 'knowledge.publish',
    REVIEW: 'knowledge.review',
    ADMIN: 'knowledge.admin',
  },

  // Membership permissions
  MEMBERSHIP: {
    CREATE: 'membership.create',
    READ: 'membership.read',
    EDIT: 'membership.edit',
    DELETE: 'membership.delete',
    ADMIN: 'membership.admin',
  },

  // Budget permissions
  BUDGET: {
    CREATE: 'budget.create',
    READ: 'budget.read',
    EDIT: 'budget.edit',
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
    EDIT: 'threshold.edit',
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
