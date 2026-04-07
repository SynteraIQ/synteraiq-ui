'use client';

import { useMemo } from 'react';
import {
  hasRequiredPermissions,
  PERMISSIONS,
} from '@synteraiq/compliance-iq';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';

/**
 * Returns the current user's accessible department IDs (from department membership).
 * - `isAdmin` / unrestricted: user has `system.admin` or `account.admin` (no department filter in UI).
 * - Non-empty `departmentIds`: user is restricted to these departments for budget/data.
 * - Empty `departmentIds` and not unrestricted: non-admin with no memberships (empty lists; not "see all").
 */
export function useAccessibleDepartments(): {
  departmentIds: string[];
  /** True when user has system or account admin (unrestricted department scope in UI). */
  isAdmin: boolean;
  isUnrestrictedDepartmentAccess: boolean;
  /** Authenticated non-admin with zero department memberships (show empty-state hints). */
  hasNoDepartmentAccess: boolean;
  isLoading: boolean;
} {
  const { user, isLoadingInitialAuth } = useAuth();

  return useMemo(() => {
    const ids = user?.accessible_department_ids ?? [];
    const departmentIds = Array.isArray(ids) ? ids : [];
    const userPermissions = user?.permissions ?? [];
    const isUnrestrictedDepartmentAccess = hasRequiredPermissions(
      userPermissions,
      [PERMISSIONS.SYSTEM.ADMIN, PERMISSIONS.ACCOUNT.ADMIN],
    );
    const hasNoDepartmentAccess =
      !!user &&
      !isLoadingInitialAuth &&
      !isUnrestrictedDepartmentAccess &&
      departmentIds.length === 0;

    return {
      departmentIds,
      isAdmin: isUnrestrictedDepartmentAccess,
      isUnrestrictedDepartmentAccess,
      hasNoDepartmentAccess,
      isLoading: isLoadingInitialAuth,
    };
  }, [user, user?.accessible_department_ids, user?.permissions, isLoadingInitialAuth]);
}
