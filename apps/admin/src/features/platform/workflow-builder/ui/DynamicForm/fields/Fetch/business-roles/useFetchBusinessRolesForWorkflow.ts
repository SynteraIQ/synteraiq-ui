import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';

/**
 * Hook to fetch business roles for workflow form field selection
 * Wraps the existing API hook and provides a clean interface
 */
export function useFetchBusinessRolesForWorkflow() {
    const { data: rolesData, isLoading, isError } = useFetchBusinessRoles();

    return {
        data: rolesData || [],
        isLoading,
        isError,
    };
}
