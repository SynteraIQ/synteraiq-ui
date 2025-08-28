/**
 * Centralized permission configuration for UI components
 * This ensures consistency across the application for permission checks
 */

import { ModuleType, ActionType } from '../model/types';

// Permission configurations for different UI features
export const UI_PERMISSIONS = {
  // AOP Management Permissions
  // Backend mapping:
  // - aop.create: Create new projects, bulk create, upload new projects from files
  // - aop.read: View projects, list, get statistics, metadata
  // - aop.update: Update existing projects, upload new data to existing projects
  // - aop.delete: Delete projects
  // - aop.approve: Approve AOP items (for future approval workflows)
  AOP: {
    CREATE: {
      module: 'aop_management' as ModuleType,
      action: 'create' as ActionType,
      description: 'Create new projects, bulk create, upload new AOP files'
    },
    READ: {
      module: 'aop_management' as ModuleType,
      action: 'read' as ActionType,
      description: 'View projects, list, get statistics, metadata'
    },
    UPDATE: {
      module: 'aop_management' as ModuleType,
      action: 'update' as ActionType,
      description: 'Update existing projects, upload new data to existing projects'
    },
    DELETE: {
      module: 'aop_management' as ModuleType,
      action: 'delete' as ActionType,
      description: 'Delete projects'
    },
    APPROVE: {
      module: 'aop_management' as ModuleType,
      action: 'approve' as ActionType,
      description: 'Approve AOP items (for future approval workflows)'
    },
    EXPORT: {
      module: 'aop_management' as ModuleType,
      action: 'export' as ActionType,
      description: 'Export AOP data'
    }
  },

  // Proposal Management Permissions
  PROPOSAL: {
    CREATE: {
      module: 'proposal_management' as ModuleType,
      action: 'create' as ActionType,
      description: 'Create new proposals'
    },
    READ: {
      module: 'proposal_management' as ModuleType,
      action: 'read' as ActionType,
      description: 'View proposals'
    },
    EDIT: {
      module: 'proposal_management' as ModuleType,
      action: 'update' as ActionType,
      description: 'Edit proposals'
    },
    DELETE: {
      module: 'proposal_management' as ModuleType,
      action: 'delete' as ActionType,
      description: 'Delete proposals'
    },
    SUBMIT: {
      module: 'proposal_management' as ModuleType,
      action: 'submit' as ActionType,
      description: 'Submit proposals for approval'
    },
    EXPORT: {
      module: 'proposal_management' as ModuleType,
      action: 'export' as ActionType,
      description: 'Export proposal data'
    }
  },

  // Approval Management Permissions
  APPROVAL: {
    READ: {
      module: 'approval_management' as ModuleType,
      action: 'read' as ActionType,
      description: 'View approvals'
    },
    APPROVE: {
      module: 'approval_management' as ModuleType,
      action: 'approve' as ActionType,
      description: 'Approve proposals'
    },
    REJECT: {
      module: 'approval_management' as ModuleType,
      action: 'reject' as ActionType,
      description: 'Reject proposals'
    },
    HOLD: {
      module: 'approval_management' as ModuleType,
      action: 'hold' as ActionType,
      description: 'Put proposals on hold'
    }
  },

  // User Management Permissions
  USER: {
    READ: {
      module: 'user_management' as ModuleType,
      action: 'read' as ActionType,
      description: 'View user information'
    },
    CREATE: {
      module: 'user_management' as ModuleType,
      action: 'create' as ActionType,
      description: 'Create new users'
    },
    EDIT: {
      module: 'user_management' as ModuleType,
      action: 'update' as ActionType,
      description: 'Edit user information'
    },
    DELETE: {
      module: 'user_management' as ModuleType,
      action: 'delete' as ActionType,
      description: 'Delete users'
    }
  },

  // Workflow Management Permissions
  WORKFLOW: {
    READ: {
      module: 'workflow_management' as ModuleType,
      action: 'read' as ActionType,
      description: 'View workflow status'
    },
    VIEW_AUDIT: {
      module: 'workflow_management' as ModuleType,
      action: 'view_audit_trail' as ActionType,
      description: 'View workflow audit trail'
    }
  },

  // Analytics Permissions
  ANALYTICS: {
    READ: {
      module: 'analytics' as ModuleType,
      action: 'read' as ActionType,
      description: 'View analytics and reports'
    }
  }
} as const;

// Role-based UI visibility configuration
export const ROLE_UI_ACCESS = {
  // Define which roles can see which UI sections
  'role-spg-admin': {
    canUploadAOP: true,
    canCreateProposals: true,
    canManageUsers: true,
    canViewAllProposals: true,
    canViewAllApprovals: false,
    canApprove: false,
    canViewAnalytics: true,
    canAccessRBAC: true
  },
  'role-initiator': {
    canUploadAOP: false,
    canCreateProposals: true,
    canManageUsers: false,
    canViewAllProposals: false, // Only own proposals
    canViewAllApprovals: false, // Only own proposal approvals
    canApprove: false,
    canViewAnalytics: false,
    canAccessRBAC: false
  },
  'role-gm-vp-evp': {
    canUploadAOP: false,
    canCreateProposals: false,
    canManageUsers: false,
    canViewAllProposals: false, // Department only
    canViewAllApprovals: true,
    canApprove: true,
    canViewAnalytics: true,
    canAccessRBAC: false
  },
  'role-dy-ceo': {
    canUploadAOP: false,
    canCreateProposals: false,
    canManageUsers: false,
    canViewAllProposals: true,
    canViewAllApprovals: true,
    canApprove: true,
    canViewAnalytics: true,
    canAccessRBAC: false
  },
  'role-ceo': {
    canUploadAOP: false,
    canCreateProposals: false,
    canManageUsers: false,
    canViewAllProposals: true,
    canViewAllApprovals: true,
    canApprove: true,
    canViewAnalytics: true,
    canAccessRBAC: false
  },
  'role-system-admin': {
    canUploadAOP: false,
    canCreateProposals: false,
    canManageUsers: true,
    canViewAllProposals: true, // View only for audit
    canViewAllApprovals: true, // View only for audit
    canApprove: false,
    canViewAnalytics: false,
    canAccessRBAC: true
  }
} as const;

// Helper function to get permission config for a feature
export function getPermissionConfig(feature: string, action: string) {
  const featureKey = feature.toUpperCase() as keyof typeof UI_PERMISSIONS;
  const actionKey = action.toUpperCase() as keyof typeof UI_PERMISSIONS[typeof featureKey];
  
  const featurePermissions = UI_PERMISSIONS[featureKey];
  if (!featurePermissions) return null;
  
  return featurePermissions[actionKey] || null;
}

// Helper to check if a role has a specific UI capability
export function roleHasCapability(roleId: string, capability: keyof typeof ROLE_UI_ACCESS['role-spg-admin']): boolean {
  const roleAccess = ROLE_UI_ACCESS[roleId as keyof typeof ROLE_UI_ACCESS];
  if (!roleAccess) return false;
  return roleAccess[capability] || false;
}

// Common permission patterns for UI components
export const PERMISSION_PATTERNS = {
  // Pattern for components that should be hidden if no permission
  HIDE_IF_NO_ACCESS: {
    denialMode: 'hide' as const,
    showDenialReason: false
  },
  
  // Pattern for buttons that should be disabled if no permission
  DISABLE_IF_NO_ACCESS: {
    denialMode: 'show-disabled' as const,
    showDenialReason: false
  },
  
  // Pattern for sections that show placeholder if no permission
  SHOW_PLACEHOLDER_IF_NO_ACCESS: {
    denialMode: 'show-placeholder' as const,
    showDenialReason: false
  },
  
  // Pattern for debugging permission issues
  DEBUG_PERMISSIONS: {
    denialMode: 'show-disabled' as const,
    showDenialReason: true
  }
} as const;

// Centralized permission messages
export const PERMISSION_MESSAGES = {
  NO_UPLOAD_PERMISSION: 'You don\'t have permission to upload AOP files',
  NO_CREATE_PERMISSION: 'You don\'t have permission to create proposals',
  NO_EDIT_PERMISSION: 'You don\'t have permission to edit this item',
  NO_DELETE_PERMISSION: 'You don\'t have permission to delete this item',
  NO_APPROVE_PERMISSION: 'You don\'t have permission to approve proposals',
  NO_VIEW_PERMISSION: 'You don\'t have permission to view this content',
  NO_EXPORT_PERMISSION: 'You don\'t have permission to export data',
  RESTRICTED_TO_DEPARTMENT: 'Access restricted to your department only',
  RESTRICTED_TO_OWN: 'You can only access your own items'
} as const;