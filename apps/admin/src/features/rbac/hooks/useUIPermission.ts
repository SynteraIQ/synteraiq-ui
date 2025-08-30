/**
 * Custom hook for UI permission checks using centralized configuration
 */

import { usePermissionGuard } from './usePermissionGuard';
import { UI_PERMISSIONS, PERMISSION_PATTERNS, PERMISSION_MESSAGES, roleHasCapability } from '../config/permissions';
import { useAuth } from '@/src/providers/AuthContext';
import { useMemo } from 'react';

// Mock role mapping until real auth is integrated
const mockUserRoles: Record<string, string> = {
  'user-spg-001': 'role-spg-admin',
  'user-spg-002': 'role-spg-admin',
  'user-init-fin-001': 'role-initiator',
  'user-init-it-001': 'role-initiator',
  'user-gm-fin-001': 'role-gm-vp-evp',
  'user-gm-it-001': 'role-gm-vp-evp',
  'user-dy-ceo-001': 'role-dy-ceo',
  'user-ceo-001': 'role-ceo',
  'user-sysadmin-001': 'role-system-admin',
};

/**
 * Hook to check UI permissions using centralized configuration
 */
export function useUIPermission(
  feature: keyof typeof UI_PERMISSIONS,
  action: string,
  context?: Record<string, any>
) {
  const { user } = useAuth();
  
  // Get the permission configuration
  const permissionConfig = useMemo(() => {
    const featurePermissions = UI_PERMISSIONS[feature];
    if (!featurePermissions) return null;
    
    const actionKey = action.toUpperCase() as keyof typeof featurePermissions;
    return featurePermissions[actionKey];
  }, [feature, action]);

  // Use the permission guard hook
  const result = usePermissionGuard(
    permissionConfig?.module || 'aop_management',
    permissionConfig?.action || 'read',
    context
  );

  return {
    ...result,
    config: permissionConfig
  };
}

/**
 * Hook to check multiple UI permissions at once
 */
export function useUIPermissions(
  permissions: Array<{
    feature: keyof typeof UI_PERMISSIONS;
    action: string;
    context?: Record<string, any>;
  }>
) {
  const results = permissions.map(({ feature, action, context }) => {
    const result = useUIPermission(feature, action, context);
    return {
      key: `${feature}.${action}`,
      ...result
    };
  });

  const allAllowed = results.every(r => r.allowed);
  const anyAllowed = results.some(r => r.allowed);
  const loading = results.some(r => r.loading);
  const errors = results.filter(r => r.error).map(r => r.error);

  return {
    permissions: results,
    allAllowed,
    anyAllowed,
    loading,
    errors
  };
}

/**
 * Hook to get UI capabilities for current user's role
 */
export function useRoleCapabilities() {
  const { user } = useAuth();
  
  // Get current user's role (with fallback)
  const userId = user?.user_id || 'user-spg-001';
  const roleId = mockUserRoles[userId] || 'role-initiator';
  
  // Build capabilities object
  const capabilities = useMemo(() => ({
    canUploadAOP: roleHasCapability(roleId, 'canUploadAOP'),
    canCreateProposals: roleHasCapability(roleId, 'canCreateProposals'),
    canManageUsers: roleHasCapability(roleId, 'canManageUsers'),
    canViewAllProposals: roleHasCapability(roleId, 'canViewAllProposals'),
    canViewAllApprovals: roleHasCapability(roleId, 'canViewAllApprovals'),
    canApprove: roleHasCapability(roleId, 'canApprove'),
    canViewAnalytics: roleHasCapability(roleId, 'canViewAnalytics'),
    canAccessRBAC: roleHasCapability(roleId, 'canAccessRBAC')
  }), [roleId]);

  return {
    roleId,
    userId,
    capabilities
  };
}

/**
 * Component-specific permission hooks for common patterns
 */

// Hook for AOP upload permission (uses create action per backend mapping)
export function useCanUploadAOP() {
  return useUIPermission('AOP', 'CREATE');
}

// Hook for proposal creation permission
export function useCanCreateProposal() {
  return useUIPermission('PROPOSAL', 'CREATE');
}

// Hook for approval actions
export function useCanApprove(context?: { amount?: number; department?: string }) {
  return useUIPermission('APPROVAL', 'APPROVE', context);
}

// Hook for user management
export function useCanManageUsers() {
  return useUIPermission('USER', 'CREATE');
}

// Hook for viewing analytics
export function useCanViewAnalytics() {
  return useUIPermission('ANALYTICS', 'READ');
}

/**
 * Get appropriate permission pattern based on component type
 */
export function getPermissionPattern(componentType: 'button' | 'section' | 'navigation' | 'debug') {
  switch (componentType) {
    case 'button':
      return PERMISSION_PATTERNS.DISABLE_IF_NO_ACCESS;
    case 'section':
      return PERMISSION_PATTERNS.SHOW_PLACEHOLDER_IF_NO_ACCESS;
    case 'navigation':
      return PERMISSION_PATTERNS.HIDE_IF_NO_ACCESS;
    case 'debug':
      return PERMISSION_PATTERNS.DEBUG_PERMISSIONS;
    default:
      return PERMISSION_PATTERNS.HIDE_IF_NO_ACCESS;
  }
}

/**
 * Get appropriate error message for permission denial
 */
export function getPermissionMessage(feature: keyof typeof UI_PERMISSIONS, action: string): string {
  const key = `NO_${action.toUpperCase()}_PERMISSION` as keyof typeof PERMISSION_MESSAGES;
  return PERMISSION_MESSAGES[key] || PERMISSION_MESSAGES.NO_VIEW_PERMISSION;
}