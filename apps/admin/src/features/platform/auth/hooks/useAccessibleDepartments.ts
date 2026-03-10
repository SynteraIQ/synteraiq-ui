'use client';

import { useMemo } from 'react';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';

/**
 * Returns the current user's accessible department IDs (from department membership).
 * - Empty array + authenticated = admin (sees all departments).
 * - Non-empty = user is restricted to these departments for budget/data.
 */
export function useAccessibleDepartments(): {
  departmentIds: string[];
  isAdmin: boolean;
  isLoading: boolean;
} {
  const { user, isLoadingInitialAuth } = useAuth();

  return useMemo(() => {
    const ids = user?.accessible_department_ids ?? [];
    return {
      departmentIds: Array.isArray(ids) ? ids : [],
      isAdmin: !!user && Array.isArray(ids) && ids.length === 0,
      isLoading: isLoadingInitialAuth,
    };
  }, [user?.accessible_department_ids, user, isLoadingInitialAuth]);
}
