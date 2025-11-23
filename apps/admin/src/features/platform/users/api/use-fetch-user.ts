import { useQuery } from '@tanstack/react-query';
import { fetchClient } from '@/src/features/platform/common/utils/api-client';
import { parseItemResponse } from '@/src/features/platform/common/utils/api-response-parser';
import { User } from '@synteraiq/compliance-iq';

/**
 * Hook to fetch a single user by ID from the API using standardized pattern
 * @param userId - The ID of the user to fetch
 * @returns Query result with user data
 */
export function useFetchUser(userId: string | undefined) {
    return useQuery<User | null>({
        queryKey: ['user', userId],
        queryFn: async (): Promise<User | null> => {
            if (!userId) {
                return null;
            }

            const url = `/core/users/${userId}`;
            const response = await fetchClient(url);

            if (!response.ok) {
                throw new Error('Failed to fetch user');
            }

            const result = await response.json();

            // Use standardized parser for single item
            return parseItemResponse<User>(result);
        },
        enabled: !!userId,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}