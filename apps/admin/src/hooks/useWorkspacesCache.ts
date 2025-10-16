/**
 * Centralized Workspace Cache Hook
 * 
 * Single source of truth for all workspace data across the app.
 * Ensures consistent data and automatic refresh after mutations.
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getComplianceIQClient } from '@/src/features/auth/api/compliance-iq-client';
import { useAuth } from '@/src/providers/AuthContext';
import type { Workspace } from '@synteraiq/compliance-iq';

// Workspace cache query key - shared across the entire app
export const WORKSPACES_CACHE_KEY = ['app', 'workspaces', 'all'] as const;

interface UseWorkspacesCacheResult {
  workspaces: Workspace[];
  workspacesById: Map<string, Workspace>;
  workspacesBySlug: Map<string, Workspace>;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  invalidate: () => void;
  getWorkspaceById: (id: string) => Workspace | undefined;
  getWorkspaceBySlug: (slug: string) => Workspace | undefined;
}

/**
 * Centralized workspace cache hook
 * 
 * Features:
 * - Fetches all workspaces once
 * - Creates indexed maps for fast lookup by ID or slug
 * - Automatic refetch on invalidation
 * - Shared across entire app
 * 
 * Usage:
 *   const { workspaces, getWorkspaceBySlug } = useWorkspacesCache();
 *   const workspace = getWorkspaceBySlug('ghial');
 */
export function useWorkspacesCache(): UseWorkspacesCacheResult {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const client = getComplianceIQClient();
  

  // Fetch all workspaces (no pagination)
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: WORKSPACES_CACHE_KEY,
    queryFn: async () => {
      const response = await client.workspaces.getWorkspaces({
        page: 1,
        page_size: 100 // Get all workspaces (within API limit)
      });
      return response.data || [];
    },
    enabled: !!user?.account_id,
    staleTime: 30 * 1000, // 30 seconds - fresher than default
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  const workspaces = data || [];

  // Create indexed maps for fast lookup
  const workspacesById = new Map<string, Workspace>();
  const workspacesBySlug = new Map<string, Workspace>();
  
  workspaces.forEach((workspace) => {
    workspacesById.set(workspace.id, workspace);
    workspacesBySlug.set(workspace.slug, workspace);
  });

  // Helper to invalidate the cache
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: WORKSPACES_CACHE_KEY });
  };

  // Helper functions for lookup
  const getWorkspaceById = (id: string) => workspacesById.get(id);
  const getWorkspaceBySlug = (slug: string) => workspacesBySlug.get(slug);

  return {
    workspaces,
    workspacesById,
    workspacesBySlug,
    isLoading,
    error: error as Error | null,
    refetch,
    invalidate,
    getWorkspaceById,
    getWorkspaceBySlug,
  };
}

/**
 * Hook to invalidate workspace cache from anywhere
 * Use this in mutations to trigger cache refresh
 */
export function useInvalidateWorkspacesCache() {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: WORKSPACES_CACHE_KEY });
    // Also invalidate the old keys for backward compatibility
    queryClient.invalidateQueries({ queryKey: ['workspaces'] });
  };
}

