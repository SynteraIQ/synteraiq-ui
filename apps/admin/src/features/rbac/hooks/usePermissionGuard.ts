import { useMemo } from 'react';
import { usePermissionCheck, useUserPermissions } from '../api/usePermissionCheck';
import { useAuth } from '@/src/providers/AuthContext';
import { ModuleType, ActionType } from '../model/types';

export interface PermissionContext {
  department?: string;
  amount?: number;
  owner_id?: string;
  approval_level?: string;
  status?: string;
  [key: string]: any;
}

export interface PermissionGuardResult {
  allowed: boolean;
  loading: boolean;
  reason?: string;
  error?: Error | null;
}

/**
 * Hook to check if current user has permission for a specific action
 * Provides loading states and error handling for UI components
 */
export const usePermissionGuard = (
  module: ModuleType,
  action: ActionType,
  context?: PermissionContext,
  options?: {
    enabled?: boolean; // Allow disabling the check
    currentUserId?: string; // Override current user (useful for testing)
  }
): PermissionGuardResult => {
  const enabled = options?.enabled !== false;
  const { user, isLoading: authLoading } = useAuth();
  
  // Use provided user ID, authenticated user, or fallback to mock user
  const currentUserId = options?.currentUserId || user?.user_id || 'user-spg-001';
  
  const {
    data: permissionResult,
    isLoading: permissionLoading,
    error
  } = usePermissionCheck(
    currentUserId,
    module,
    action,
    context
  );

  return useMemo(() => ({
    allowed: enabled ? (permissionResult?.allowed || false) : true,
    loading: enabled ? (authLoading || permissionLoading) : false,
    reason: permissionResult?.reason,
    error: error as Error | null
  }), [enabled, permissionResult, authLoading, permissionLoading, error]);
};

/**
 * Hook to get all permissions for current user
 * Useful for bulk permission checks or pre-loading permissions
 */
export const useCurrentUserPermissions = (currentUserId?: string) => {
  const { user } = useAuth();
  const userId = currentUserId || user?.user_id || 'user-spg-001'; // Use authenticated user or fallback
  
  const {
    data: permissions,
    isLoading,
    error
  } = useUserPermissions(userId);

  return {
    permissions: permissions || {},
    loading: isLoading,
    error: error as Error | null
  };
};

/**
 * Utility hook for checking multiple permissions at once
 * Returns an object with permission results keyed by "module.action"
 */
export const useMultiplePermissions = (
  checks: Array<{
    key: string;
    module: ModuleType;
    action: ActionType;
    context?: PermissionContext;
  }>,
  currentUserId?: string
) => {
  const userId = currentUserId || 'user-spg-001';
  
  const results: Record<string, PermissionGuardResult> = {};
  let hasLoading = false;
  let hasError = false;

  checks.forEach(({ key, module, action, context }) => {
    const result = usePermissionGuard(module, action, context, { currentUserId: userId });
    results[key] = result;
    
    if (result.loading) hasLoading = true;
    if (result.error) hasError = true;
  });

  return {
    permissions: results,
    loading: hasLoading,
    error: hasError
  };
};

/**
 * Department-scoped permission check
 * Automatically adds current user's department to context
 */
export const useDepartmentPermission = (
  module: ModuleType,
  action: ActionType,
  additionalContext?: PermissionContext,
  currentUserId?: string
) => {
  // Mock department lookup - in real app, this would come from user context
  const mockUserDepartments: Record<string, string> = {
    'user-spg-001': 'SPG',
    'user-spg-002': 'SPG', 
    'user-init-fin-001': 'Finance',
    'user-init-it-001': 'IT',
    'user-gm-fin-001': 'Finance',
    'user-gm-it-001': 'IT'
  };
  
  const userId = currentUserId || 'user-spg-001';
  const userDepartment = mockUserDepartments[userId];
  
  const context = {
    ...additionalContext,
    department: userDepartment
  };

  return usePermissionGuard(module, action, context, { currentUserId: userId });
};

/**
 * Amount-based permission check
 * Useful for approval workflows with monetary thresholds
 */
export const useAmountPermission = (
  action: ActionType,
  amount: number,
  additionalContext?: PermissionContext,
  currentUserId?: string
) => {
  const context = {
    ...additionalContext,
    amount
  };

  return usePermissionGuard('approval_management', action, context, { currentUserId });
};

/**
 * Ownership-based permission check
 * Restricts access to items owned by the current user
 */
export const useOwnershipPermission = (
  module: ModuleType,
  action: ActionType,
  ownerId: string,
  additionalContext?: PermissionContext,
  currentUserId?: string
) => {
  const userId = currentUserId || 'user-spg-001';
  
  const context = {
    ...additionalContext,
    owner_id: ownerId
  };

  return usePermissionGuard(module, action, context, { currentUserId: userId });
};

/**
 * Permission check with automatic error boundary
 * Falls back to "denied" if there's an error
 */
export const useSafePermissionGuard = (
  module: ModuleType,
  action: ActionType,
  context?: PermissionContext,
  currentUserId?: string
): Omit<PermissionGuardResult, 'error'> => {
  const result = usePermissionGuard(module, action, context, { currentUserId });
  
  return {
    allowed: result.error ? false : result.allowed,
    loading: result.loading,
    reason: result.error ? 'Permission check failed' : result.reason
  };
};