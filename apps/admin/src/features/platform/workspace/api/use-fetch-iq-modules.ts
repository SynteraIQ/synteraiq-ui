import { useQuery } from '@tanstack/react-query';
import { getIQModules } from '@/src/features/platform/auth/utils/auth-utils';

/**
 * Hook to get IQ modules from cached auth storage (populated at login)
 * No API call needed - modules are stored in authStorage during login
 *
 * Returns the raw cached modules data (format varies based on what backend returns)
 */
export const useFetchIQModules = (workspaceSlug?: string) => {
  return useQuery({
    queryKey: ['iq-modules-catalog', workspaceSlug ?? 'all'],
    queryFn: async () => {
      // Get modules from auth storage (cached at login)
      const cachedModules = getIQModules();

      if (!cachedModules) {
        // Return empty structure if not cached (user may need to re-login)
        return { modules: [] };
      }

      return cachedModules;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
};