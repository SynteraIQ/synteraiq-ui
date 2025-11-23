import { useState, useCallback, useMemo } from 'react';

export interface UseDepartmentFilterOptions {
  onFilterChange?: (departmentId: string | null) => void;
}

export interface UseDepartmentFilterReturn {
  selectedDepartmentId: string | null;
  setSelectedDepartmentId: (id: string | null) => void;
  clearDepartmentFilter: () => void;
  hasDepartmentFilter: boolean;
}

/**
 * Hook to manage department filter state
 *
 * @param options - Configuration options
 * @returns Department filter state and handlers
 *
 * @example
 * ```tsx
 * const departmentFilter = useDepartmentFilter({
 *   onFilterChange: () => pagination.resetToFirstPage(),
 * });
 *
 * // Use with API
 * const { data } = useFetchItems({
 *   department_id: departmentFilter.selectedDepartmentId || undefined,
 * });
 * ```
 */
export function useDepartmentFilter(
  options: UseDepartmentFilterOptions = {}
): UseDepartmentFilterReturn {
  const { onFilterChange } = options;

  const [selectedDepartmentId, setSelectedDepartmentIdState] = useState<string | null>(null);

  const setSelectedDepartmentId = useCallback((id: string | null) => {
    setSelectedDepartmentIdState(id);
    onFilterChange?.(id);
  }, [onFilterChange]);

  const clearDepartmentFilter = useCallback(() => {
    setSelectedDepartmentIdState(null);
    onFilterChange?.(null);
  }, [onFilterChange]);

  const hasDepartmentFilter = selectedDepartmentId !== null;

  return useMemo(() => ({
    selectedDepartmentId,
    setSelectedDepartmentId,
    clearDepartmentFilter,
    hasDepartmentFilter,
  }), [
    selectedDepartmentId,
    setSelectedDepartmentId,
    clearDepartmentFilter,
    hasDepartmentFilter,
  ]);
}
