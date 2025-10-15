/**
 * Centralized Users Cache Hook
 * 
 * Single source of truth for all user data across the app.
 * Ensures consistent data and automatic refresh after mutations.
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '@/src/features/auth/api/compliance-iq-client';
import { useAuth } from '@/src/providers/AuthContext';

// User cache query key - shared across the entire app
export const USERS_CACHE_KEY = ['app', 'users', 'all'] as const;

interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  roles?: any[];
  [key: string]: any;
}

interface UseUsersCacheResult {
  users: User[];
  usersById: Map<string, User>;
  usersByEmail: Map<string, User>;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  invalidate: () => void;
  getUserById: (id: string) => User | undefined;
  getUserByEmail: (email: string) => User | undefined;
}

/**
 * Centralized users cache hook
 * 
 * Features:
 * - Fetches all users once
 * - Creates indexed maps for fast lookup by ID or email
 * - Automatic refetch on invalidation
 * - Shared across entire app
 * 
 * Usage:
 *   const { users, getUserById } = useUsersCache();
 *   const user = getUserById('user-id');
 */
export function useUsersCache(): UseUsersCacheResult {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const client = getComplianceIQClient();

  // Fetch all users (no pagination)
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: USERS_CACHE_KEY,
    queryFn: async () => {
      const response = await client.users.list({
        page: 1,
        page_size: 1000 // Get all users
      });
      return response.data || [];
    },
    enabled: !!user?.account_id,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  const users = data || [];

  // Create indexed maps for fast lookup
  const usersById = new Map<string, User>();
  const usersByEmail = new Map<string, User>();
  
  users.forEach((user: User) => {
    usersById.set(user.id, user);
    usersByEmail.set(user.email.toLowerCase(), user);
  });

  // Helper to invalidate the cache
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: USERS_CACHE_KEY });
  };

  // Helper functions for lookup
  const getUserById = (id: string) => usersById.get(id);
  const getUserByEmail = (email: string) => usersByEmail.get(email.toLowerCase());

  return {
    users,
    usersById,
    usersByEmail,
    isLoading,
    error: error as Error | null,
    refetch,
    invalidate,
    getUserById,
    getUserByEmail,
  };
}

/**
 * Hook to invalidate users cache from anywhere
 * Use this in mutations to trigger cache refresh
 */
export function useInvalidateUsersCache() {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: USERS_CACHE_KEY });
    // Also invalidate the old keys for backward compatibility
    queryClient.invalidateQueries({ queryKey: ['users'] });
  };
}

