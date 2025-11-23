import { useFetchRoles } from '@/src/features/platform/auth/api/useFetchRoles';

/**
 * Hook to fetch roles for workflow form field selection
 * Wraps the existing API hook and provides a clean interface
 */
export function useFetchRolesForWorkflow() {
    const { data: rolesResponse, isLoading, isError } = useFetchRoles({ page: 1, page_size: 100 });

    return {
        data: rolesResponse?.items || [],
        isLoading,
        isError,
    };
}

