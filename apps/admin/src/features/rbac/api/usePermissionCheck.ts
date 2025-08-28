import { fetchClient } from '@/src/utils/api-client';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import { useAuth } from '@/lib/auth-context';
import { PermissionCheckRequest, PermissionCheckResponse, ModuleType, ActionType } from '../model/types';

// Mock permission check logic based on RBAC matrix
const mockPermissionCheck = (
  user_id: string, 
  module: ModuleType, 
  action: ActionType, 
  context?: Record<string, any>
): PermissionCheckResponse => {
  console.log('🔍 Mock Permission Check:', { user_id, module, action });
  
  // Mock user role mapping
  const mockUserRoles: Record<string, string> = {
    'user-ceo-001': 'role-ceo',
    'user-dy-ceo-001': 'role-dy-ceo',
    'user-gm-fin-001': 'role-gm-vp-evp',
    'user-gm-it-001': 'role-gm-vp-evp',
    'user-spg-001': 'role-spg-admin',
    'user-spg-002': 'role-spg-admin',
    'user-init-fin-001': 'role-initiator',
    'user-init-it-001': 'role-initiator',
    'user-sysadmin-001': 'role-system-admin',
  };

  const userRole = mockUserRoles[user_id];
  console.log('📋 User Role:', userRole, 'for user:', user_id);
  
  if (!userRole) {
    console.warn('❌ User role not found for:', user_id);
    return { allowed: false, reason: 'User role not found' };
  }

  // Permission matrix based on the provided RBAC table
  const permissionMatrix: Record<string, Record<string, Record<string, boolean>>> = {
    'role-spg-admin': {
      'aop_management': { 'create': true, 'read': true, 'update': true, 'delete': true, 'approve': false, 'export': true, 'view_audit_trail': true },
      'proposal_management': { 'create': true, 'read': true, 'update': true, 'delete': true, 'submit': true, 'export': true, 'view_audit_trail': true },
      'approval_management': { 'read': false, 'approve': false, 'reject': false, 'hold': false },
      'workflow_management': { 'read': false, 'view_audit_trail': false },
      'user_management': { 'create': true, 'read': true, 'update': true, 'delete': true }
    },
    'role-initiator': {
      'aop_management': { 'read': true, 'create': false, 'update': false, 'delete': false, 'export': false },
      'proposal_management': { 'create': true, 'read': true, 'update': true, 'submit': true, 'delete': false, 'export': false },
      'approval_management': { 'read': true, 'approve': false, 'reject': false, 'hold': false }, // Limited - view own proposals
      'workflow_management': { 'read': false, 'view_audit_trail': false },
      'user_management': { 'read': false, 'create': false, 'update': false, 'delete': false }
    },
    'role-gm-vp-evp': {
      'aop_management': { 'read': true, 'create': false, 'update': false, 'delete': false, 'export': false },
      'proposal_management': { 'read': true, 'create': false, 'update': false, 'delete': false, 'export': false }, // Department only
      'approval_management': { 'read': true, 'approve': true, 'reject': true, 'hold': true }, // As per DoP
      'workflow_management': { 'read': false, 'view_audit_trail': false },
      'user_management': { 'read': false, 'create': false, 'update': false, 'delete': false }
    },
    'role-dy-ceo': {
      'aop_management': { 'read': true, 'create': false, 'update': false, 'delete': false, 'export': false },
      'proposal_management': { 'read': true, 'create': false, 'update': false, 'delete': false, 'export': false },
      'approval_management': { 'read': true, 'approve': true, 'reject': true, 'hold': true }, // As per matrix
      'workflow_management': { 'read': true, 'view_audit_trail': true },
      'user_management': { 'read': false, 'create': false, 'update': false, 'delete': false }
    },
    'role-ceo': {
      'aop_management': { 'read': true, 'create': false, 'update': false, 'delete': false, 'export': false },
      'proposal_management': { 'read': true, 'create': false, 'update': false, 'delete': false, 'export': false },
      'approval_management': { 'read': true, 'approve': true, 'reject': true, 'hold': true }, // Final approval >20L
      'workflow_management': { 'read': true, 'view_audit_trail': true },
      'user_management': { 'read': false, 'create': false, 'update': false, 'delete': false }
    },
    'role-system-admin': {
      'aop_management': { 'read': true, 'view_audit_trail': true, 'create': false, 'update': false, 'delete': false },
      'proposal_management': { 'read': true, 'view_audit_trail': true, 'create': false, 'update': false, 'delete': false },
      'approval_management': { 'read': true, 'view_audit_trail': true, 'approve': false, 'reject': false, 'hold': false },
      'workflow_management': { 'read': true, 'view_audit_trail': true },
      'user_management': { 'create': true, 'read': true, 'update': true, 'delete': true }
    }
  };

  const rolePermissions = permissionMatrix[userRole];
  if (!rolePermissions) {
    return { allowed: false, reason: 'Role permissions not defined' };
  }

  const modulePermissions = rolePermissions[module];
  if (!modulePermissions) {
    return { allowed: false, reason: `No permissions defined for module: ${module}` };
  }

  const hasPermission = modulePermissions[action];
  console.log('✅ Permission Check Result:', { 
    role: userRole, 
    module, 
    action, 
    hasPermission,
    modulePermissions 
  });
  
  if (hasPermission === undefined) {
    console.warn(`❌ Action '${action}' not defined for module '${module}'`);
    return { allowed: false, reason: `Action '${action}' not defined for module '${module}'` };
  }

  // Additional context-based checks
  if (hasPermission && context) {
    // Department-based access control
    if (userRole === 'role-initiator' && module === 'proposal_management' && context.department) {
      // Initiators can only access proposals from their department
      const userDept = getUserDepartment(user_id);
      if (userDept !== context.department) {
        return { allowed: false, reason: 'Access restricted to own department' };
      }
    }

    // Amount-based approval limits
    if (hasPermission && action === 'approve' && context.amount) {
      const approvalLimit = getApprovalLimit(userRole);
      if (context.amount > approvalLimit) {
        return { allowed: false, reason: `Amount exceeds approval limit of ₹${approvalLimit}` };
      }
    }

    // Ownership-based access
    if (hasPermission && context.owner_id && userRole === 'role-initiator') {
      if (context.owner_id !== user_id) {
        return { allowed: false, reason: 'Access restricted to own records' };
      }
    }
  }

  return { allowed: hasPermission, reason: hasPermission ? 'Permission granted' : 'Permission denied' };
};

// Helper functions for mock data
const getUserDepartment = (user_id: string): string => {
  const deptMapping: Record<string, string> = {
    'user-init-fin-001': 'Finance',
    'user-init-it-001': 'IT',
    'user-gm-fin-001': 'Finance',
    'user-gm-it-001': 'IT',
  };
  return deptMapping[user_id] || 'Unknown';
};

const getApprovalLimit = (role: string): number => {
  const limits: Record<string, number> = {
    'role-gm-vp-evp': 2500000, // 25L
    'role-dy-ceo': 5000000, // 50L  
    'role-ceo': Infinity, // Unlimited
  };
  return limits[role] || 0;
};

// Single permission check hook
export const usePermissionCheck = (
  user_id: string,
  module: ModuleType,
  action: ActionType,
  context?: Record<string, any>
) => {
  const { user } = useAuth();
  
  return useQuery<PermissionCheckResponse>({
    queryKey: ['rbac', 'permission-check', user_id, module, action, context],
    queryFn: async () => {
      if (env.MOCK_API_RESPONSE || !user) {
        // Add small delay to simulate API call
        await new Promise(resolve => setTimeout(resolve, 100));
        return mockPermissionCheck(user_id, module, action, context);
      }

      try {
        const request: PermissionCheckRequest = {
          user_id: user_id || user.user_id,
          module,
          resource: 'default',
          action,
          context: {
            ...context,
            user_roles: user.roles,
            workspace_id: user.workspace_id,
            account_id: user.account_id,
            user_department: getUserDepartmentFromAuth(user)
          }
        };

        const response = await fetchClient('/rbac/permission-check', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
        });

        if (!response.ok) {
          console.warn('Permission check API failed, falling back to mock data');
          return mockPermissionCheck(user_id, module, action, context);
        }

        return response.json();
      } catch (error) {
        console.warn('Permission check API error:', error, 'Falling back to mock data');
        return mockPermissionCheck(user_id, module, action, context);
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - permissions don't change frequently
    gcTime: 30 * 60 * 1000, // 30 minutes - keep in cache longer
    refetchOnWindowFocus: false, // Don't refetch on window focus for navigation items
    refetchOnMount: false, // Don't refetch if data exists
    enabled: true // Always run - we have fallback logic
  });
};

// Batch permission check hook (for checking multiple permissions at once)
export const useBatchPermissionCheck = (
  user_id: string,
  checks: Array<{ module: ModuleType; action: ActionType; context?: Record<string, any> }>
) => {
  return useQuery<Record<string, PermissionCheckResponse>>({
    queryKey: ['rbac', 'batch-permission-check', user_id, checks],
    queryFn: async () => {
      if (env.MOCK_API_RESPONSE) {
        await new Promise(resolve => setTimeout(resolve, 150));
        
        const results: Record<string, PermissionCheckResponse> = {};
        checks.forEach((check, index) => {
          const key = `${check.module}.${check.action}`;
          results[key] = mockPermissionCheck(user_id, check.module, check.action, check.context);
        });
        
        return results;
      }

      const response = await fetchClient('/rbac/batch-permission-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id, checks }),
      });

      if (!response.ok) {
        throw new Error('Failed to check permissions');
      }

      return response.json();
    },
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

// Hook to get all permissions for a user (useful for UI rendering decisions)
export const useUserPermissions = (user_id?: string) => {
  const { user } = useAuth();
  const targetUserId = user_id || user?.user_id;
  
  return useQuery<Record<string, Record<string, boolean>>>({
    queryKey: ['rbac', 'user-permissions', targetUserId],
    queryFn: async () => {
      if (env.MOCK_API_RESPONSE || !user || !targetUserId) {
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Return all permissions for the user's role
        const mockUserRoles: Record<string, string> = {
          'user-ceo-001': 'role-ceo',
          'user-dy-ceo-001': 'role-dy-ceo',
          'user-gm-fin-001': 'role-gm-vp-evp',
          'user-spg-001': 'role-spg-admin',
          'user-init-fin-001': 'role-initiator',
          'user-sysadmin-001': 'role-system-admin',
        };
        
        // Mock simplified permission structure
        const userRole = mockUserRoles[targetUserId || 'user-spg-001'];
        if (!userRole) return {};
        
        const permissionMap: Record<string, Record<string, boolean>> = {
          'role-spg-admin': {
            'aop.full_access': true,
            'proposal.full_access': true,
            'user.manage': true,
            'approval.none': true
          },
          'role-initiator': {
            'aop.view_only': true,
            'proposal.create_edit': true,
            'approval.limited': true
          },
          'role-gm-vp-evp': {
            'aop.view_only': true,
            'proposal.view_dept': true,
            'approval.by_dop': true
          },
          'role-ceo': {
            'aop.view_only': true,
            'proposal.view_all': true,
            'approval.final': true,
            'audit.view_all': true
          }
        };
        
        return permissionMap[userRole] || {};
      }

      try {
        const response = await fetchClient(`/rbac/users/${targetUserId}/permissions`);
        
        if (!response.ok) {
          console.warn('User permissions API failed, falling back to mock data');
          return {};
        }

        return response.json();
      } catch (error) {
        console.warn('User permissions API error:', error, 'Falling back to mock data');
        return {};
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!targetUserId && !!user
  });
};

// Helper function to extract department from auth user data
const getUserDepartmentFromAuth = (user: any): string => {
  // Extract department from user roles or workspace data
  if (user.roles?.some((role: string) => role.includes('finance'))) return 'Finance';
  if (user.roles?.some((role: string) => role.includes('it'))) return 'IT';
  if (user.workspace_slug) {
    const dept = user.workspace_slug.split('-')[0];
    return dept.charAt(0).toUpperCase() + dept.slice(1);
  }
  return 'Unknown';
};