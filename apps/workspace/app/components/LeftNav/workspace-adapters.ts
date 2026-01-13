/**
 * Workspace app adapters for LeftNav
 * These provide simplified versions of admin app hooks/providers
 */

import { usePathname } from 'next/navigation';
import { useWorkspacePermissions } from '../../hooks/useWorkspacePermissions';

/**
 * Simplified slug provider - workspace app doesn't use slugs
 */
export function useWorkspaceSlug() {
  return { slug: '' }; // No slug in workspace app
}

/**
 * Simplified permissions hook adapter
 */
export function useWorkspacePermissionsAdapter() {
  const { hasPermissions } = useWorkspacePermissions();
  return { hasPermissions };
}

/**
 * Simplified workspace terminology - always "workspace"
 */
export function useWorkspaceTerminologyAdapter() {
  return {
    workspacePlural: 'Workspaces',
    workspaceSingular: 'Workspace',
  };
}

/**
 * Simplified auth hook - just return basic user info
 */
export function useWorkspaceAuth() {
  const { user } = useWorkspacePermissions();
  return {
    user: user ? {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      account_id: user.account_id,
    } : null,
    logout: async () => {
      // Handle logout
      if (typeof window !== 'undefined') {
        const Cookies = (await import('js-cookie')).default;
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        window.location.href = '/auth/login';
      }
    },
    isAzureAuthenticated: false,
    isBackendAuthenticated: !!user,
  };
}

/**
 * Simplified playbooks hooks - return empty for now
 */
export function useWorkspacePlaybooksAdapter() {
  return {
    playbooks: [],
    loading: false,
    error: null,
  };
}

export function useAccountPlaybooksAdapter() {
  return {
    playbooks: [],
    loading: false,
    error: null,
  };
}

/**
 * Simplified workspaces cache - return empty for now
 */
export function useWorkspacesCacheAdapter() {
  return {
    getWorkspaceBySlug: () => undefined,
    isLoading: false,
    error: null,
  };
}

