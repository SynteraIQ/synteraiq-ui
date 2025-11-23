import { useFetchBusinessRoles } from '@/src/features/platform/business-roles/api/useFetchBusinessRoles';

/**
 * Hook to fetch business roles for workflow form field selection
 * Wraps the existing API hook and provides a clean interface
 */
export function useFetchBusinessRolesForWorkflow() {
    const { data: rolesResponse, isLoading, isError } = useFetchBusinessRoles({ page_size: 100 });

    return {
        data: rolesResponse?.items || [],
        isLoading,
        isError,
    };
}
