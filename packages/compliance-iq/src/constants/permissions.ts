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
    PASSWORD: 'user.password',

    // Note: These are conceptual groupings, map to role.* permissions in backend
    ROLES_CREATE: 'role.assign',    // Assign roles to users
    ROLES_READ: 'role.read',        // View user roles
    ROLES_UPDATE: 'role.assign',    // Update user role assignments
    ROLES_DELETE: 'role.assign',    // Remove user role assignments

    ACTIVITY_READ: 'audit.read',    // View user activity (audit logs)
  },

  // Workspace permissions
  WORKSPACE: {
    CREATE: 'workspace.create',
    READ: 'workspace.read',
    UPDATE: 'workspace.update',
    DELETE: 'workspace.delete',
    ADMIN: 'workspace.admin',
    INVITE: 'workspace.invite',

    // Note: workspace.members.* deprecated - use USER.* permissions instead
    // Kept for backward compatibility during transition
    MEMBERS_CREATE: 'user.create',  // Simplified from workspace.members.create
    MEMBERS_READ: 'user.read',      // Simplified from workspace.members.read
    MEMBERS_UPDATE: 'user.update',  // Simplified from workspace.members.update
    MEMBERS_DELETE: 'user.delete',  // Simplified from workspace.members.delete

    // Workspace settings are part of workspace.update permission
    SETTINGS_READ: 'workspace.read',     // Simplified
    SETTINGS_UPDATE: 'workspace.update', // Simplified

    ACTIVITY_READ: 'audit.read',  // View workspace audit logs
  },

  // Budget permissions (Allocations)
  BUDGET: {
    CREATE: 'budget.allocation.create',
    READ: 'budget.allocation.read',
    UPDATE: 'budget.allocation.update',
    DELETE: 'budget.allocation.delete',
    APPROVE: 'budget.allocation.approve',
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

  // CapEx permissions - Approval Matrices (Approval Chains/DOP)
  CAPEX_APPROVAL_MATRIX: {
    CREATE: 'capex.approval_matrix.create',
    READ: 'capex.approval_matrix.read',
    UPDATE: 'capex.approval_matrix.update',
    DELETE: 'capex.approval_matrix.delete',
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

  // Business Role permissions (CEO, VP, GM, HOD, SPG, etc.)
  BUSINESS_ROLE: {
    CREATE: 'core.business_role.create',
    READ: 'core.business_role.read',
    UPDATE: 'core.business_role.update',
    DELETE: 'core.business_role.delete',
  },

  // Membership permissions
  MEMBERSHIP: {
    CREATE: 'membership.create',
    READ: 'membership.read',
    UPDATE: 'membership.update',
    DELETE: 'membership.delete',
    ADMIN: 'membership.admin',
  },

  // Playbook permissions
  PLAYBOOK: {
    CREATE: 'playbook.create',
    READ: 'playbook.read',
    UPDATE: 'playbook.update',
    DELETE: 'playbook.delete',
    SEED: 'playbook.seed',
    ADMIN: 'playbook.admin',
  },

  // Workflow permissions
  WORKFLOW: {
    CREATE: 'workflow.create',
    READ: 'workflow.read',
    UPDATE: 'workflow.update',
    DELETE: 'workflow.delete',
    EXECUTE: 'workflow.execute',
    ADMIN: 'workflow.admin',
  },

  // Integration permissions
  INTEGRATION: {
    CREATE: 'integration.create',
    READ: 'integration.read',
    UPDATE: 'integration.update',
    DELETE: 'integration.delete',
    CONNECT: 'integration.connect',
    ADMIN: 'integration.admin',
  },
} as const;

// Type for all permission values
export type Permission =
  typeof PERMISSIONS[keyof typeof PERMISSIONS][keyof typeof PERMISSIONS[keyof typeof PERMISSIONS]];
