import { useFetchUsers as useUsersApi } from '@/src/features/platform/users/api/use-fetch-users';

/**
 * Hook to fetch users for form field selection
 * Wraps the existing API hook and provides a clean interface
 */
export function useFetchUsers() {
    const { data: usersResponse, isLoading, isError } = useUsersApi();

    return {
        data: usersResponse?.items || [],
        isLoading,
        isError,
    };
}

