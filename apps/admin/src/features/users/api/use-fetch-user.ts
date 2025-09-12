import { useQuery } from '@tanstack/react-query';
import { getComplianceIQClient } from '../../auth/api/compliance-iq-client';

/**
 * Hook to fetch a single user by ID from the API
 * @param userId - The ID of the user to fetch
 * @returns Query result with user data
 */
export function useFetchUser(userId: string | undefined) {
    const client = getComplianceIQClient();
    
    return useQuery({
        queryKey: ['user', userId],
        queryFn: () => userId ? client.users.get(userId) : Promise.resolve(null),
        enabled: !!userId,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
    });
}