/**
 * System-wide permission constants (aligned with backend permissions)
 */

export const PERMISSIONS = {

  // Policy permissions
  POLICY: {
    CREATE: 'policy.create',
    READ: 'policy.read',
    UPDATE: 'policy.update',
    DELETE: 'policy.delete',
    REVIEW: 'policy.review',
  },

  // Role permissions
  ROLE: {
    CREATE: 'role.create',
    READ: 'role.read',
    UPDATE: 'role.update',
    DELETE: 'role.delete',
    ASSIGN: 'role.assign',
    ADMIN: 'role.admin',
  },

  // User permissions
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

  // Workspace permissions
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

  // Budget permissions
  BUDGET: {
    CREATE: 'budget.create',
    READ: 'budget.read',
    UPDATE: 'budget.update',
    DELETE: 'budget.delete',
    APPROVE: 'budget.approve',
    ADMIN: 'budget.admin',
  },

  // Audit permissions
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

  // CapEx permissions - Proposals
  CAPEX_PROPOSAL: {
    CREATE: 'capex.proposal.create',
    READ: 'capex.proposal.read',
    UPDATE: 'capex.proposal.update',
    DELETE: 'capex.proposal.delete',
  },

  // CapEx permissions - Projects
  CAPEX_PROJECT: {
    CREATE: 'capex.project.create',
    READ: 'capex.project.read',
    UPDATE: 'capex.project.update',
    UPLOAD: 'capex.project.upload',
    DELETE: 'capex.project.delete',
    ADMIN: 'capex.project.admin',
  },

  // CapEx permissions - Approvals
  CAPEX_APPROVAL: {
    CREATE: 'capex.approval.create',
    READ: 'capex.approval.read',
    UPDATE: 'capex.approval.update',
    DELETE: 'capex.approval.delete',
    APPROVE: 'capex.approval.approve',
    REJECT: 'capex.approval.reject',
    HOLD: 'capex.approval.hold',
    RELEASE: 'capex.approval.release',
  },

  // CapEx permissions - Attachments
  CAPEX_ATTACHMENT: {
    CREATE: 'capex.attachment.create',
    READ: 'capex.attachment.read',
    UPDATE: 'capex.attachment.update',
    DELETE: 'capex.attachment.delete',
    UPLOAD: 'capex.attachment.upload',
    ADMIN: 'capex.attachment.admin',
  },

  // CapEx general
  CAPEX: {
    READ: 'capex.read',
    ADMIN: 'capex.admin',
  },

  // Workflow permissions
  WORKFLOW: {
    CREATE: 'workflow.create',
    READ: 'workflow.read',
    EXECUTE: 'workflow.execute',
    APPROVE: 'workflow.approve',
    ADMIN: 'workflow.admin',
  },

  // System permissions
  SYSTEM: {
    ADMIN: 'system.admin',
    CONFIG: 'system.config',
    AUDIT: 'system.audit',
  },

  // Account permissions
  ACCOUNT: {
    CREATE: 'account.create',
    READ: 'account.read',
    UPDATE: 'account.update',
    DELETE: 'account.delete',
    ADMIN: 'account.admin',
  },

  // Knowledge permissions
  KNOWLEDGE: {
    CREATE: 'knowledge.create',
    READ: 'knowledge.read',
    UPDATE: 'knowledge.update',
    DELETE: 'knowledge.delete',
    PUBLISH: 'knowledge.publish',
    REVIEW: 'knowledge.review',
    ADMIN: 'knowledge.admin',
  },

  // Department permissions
  DEPARTMENT: {
    CREATE: 'department.create',
    READ: 'department.read',
    UPDATE: 'department.update',
    DELETE: 'department.delete',
    ADMIN: 'department.admin',
  },

  // Membership permissions
  MEMBERSHIP: {
    CREATE: 'membership.create',
    READ: 'membership.read',
    UPDATE: 'membership.update',
    DELETE: 'membership.delete',
    ADMIN: 'membership.admin',
  },
} as const;

// Type for all permission values
export type Permission =
  typeof PERMISSIONS[keyof typeof PERMISSIONS][keyof typeof PERMISSIONS[keyof typeof PERMISSIONS]];
