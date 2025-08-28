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
  // Mock user role mapping
  const mockUserRoles: Record<string, string> = {
    // Test users
    'c959f224-dfab-4383-af26-e3009f6aab47': 'role-spg-admin', // test@example.com
    'test-user': 'role-spg-admin',
    
    // Mock demo users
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

  // If user_id is not in mockUserRoles, fallback to SPG admin for testing
  let userRole = mockUserRoles[user_id];
  
  if (!userRole) {
    // For any authenticated user not in our mock list, treat them as SPG admin
    // This is for development/testing purposes
    userRole = 'role-spg-admin';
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
  
  if (hasPermission === undefined) {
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
      // Only use mock if explicitly set OR no user at all
      const shouldUseMock = env.MOCK_API_RESPONSE === true && !user;
      
      if (shouldUseMock) {
        // Add small delay to simulate API call
        await new Promise(resolve => setTimeout(resolve, 100));
        return mockPermissionCheck(user_id, module, action, context);
      }

      try {
        // Build permission key in backend format: module.action
        // Backend uses "aop" instead of "aop_management"
        const moduleMap: Record<string, string> = {
          'aop_management': 'aop',
          'proposal_management': 'proposal',
          'approval_management': 'approval',
          'workflow_management': 'workflow',
          'user_management': 'user',
          'analytics': 'analytics',
          'audit_logs': 'audit'
        };
        
        const backendModule = moduleMap[module] || module;
        const permissionKey = `${backendModule}.${action}`;
        
        console.log('🔑 Checking permission:', {
          module,
          action,
          backendModule,
          permissionKey,
          user_id,
          hasAuth: !!user
        });

        // Use the correct endpoint and method
        const response = await fetchClient('/rbac/permission-check', {
          method: 'POST',
          body: JSON.stringify({
            permission_key: permissionKey
          })
        });

        if (!response.ok) {
          console.error('❌ Permission API failed:', response.status);
          // Don't fall back to mock for authenticated users
          return { 
            allowed: false, 
            reason: `API permission check failed: ${response.status}` 
          };
        }

        const data = await response.json();
        console.log('✅ Backend response:', data);
        
        // Map backend response to our format
        const result = {
          allowed: data.has_permission === true,
          reason: data.message,
          conditions: data.conditions
        };
        
        console.log('📤 Returning:', result);
        return result;
      } catch (error) {
        console.error('Permission check API error:', error);
        // For authenticated users, don't fall back to mock - return denied
        if (user) {
          return { 
            allowed: false, 
            reason: `Permission check failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
          };
        }
        // Only fall back to mock for unauthenticated users
        console.warn('Falling back to mock data for unauthenticated user');
        return mockPermissionCheck(user_id, module, action, context);
      }
    },
    staleTime: 0, // Always fetch fresh data for now (debugging)
    gcTime: 0, // Don't cache for now (debugging)
    refetchOnWindowFocus: true, // Refetch on focus
    refetchOnMount: true, // Always refetch on mount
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