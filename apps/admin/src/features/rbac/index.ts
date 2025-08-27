/**
 * RBAC Feature Module
 * Centralized exports for Role-Based Access Control
 */

// UI Components
export { WithPermission, WithPermissionButton, WithPermissionField, PermissionDebug } from './ui/WithPermission/WithPermission';
export { ProtectedRoute } from './ui/ProtectedRoute/ProtectedRoute';

// Configuration
export { 
  UI_PERMISSIONS, 
  PERMISSION_PATTERNS, 
  PERMISSION_MESSAGES,
  ROLE_UI_ACCESS,
  getPermissionConfig,
  roleHasCapability 
} from './config/permissions';

// Hooks
export { usePermissionGuard, useCurrentUserPermissions, useMultiplePermissions } from './hooks/usePermissionGuard';
export { 
  useUIPermission,
  useUIPermissions,
  useRoleCapabilities,
  useCanUploadAOP,
  useCanCreateProposal,
  useCanApprove,
  useCanManageUsers,
  useCanViewAnalytics,
  getPermissionPattern,
  getPermissionMessage
} from './hooks/useUIPermission';

// Types
export type { 
  User, 
  Role, 
  Permission, 
  ModuleType, 
  ActionType, 
  AccessLevel,
  Department,
  PermissionCheckRequest,
  PermissionCheckResponse 
} from './model/types';