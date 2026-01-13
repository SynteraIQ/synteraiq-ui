'use client';

import { useState, useEffect, useMemo } from 'react';
import { createAuthClient, createFetchClient } from '@synteraiq/platform-api';
import type { AuthMeResponse } from '@synteraiq/platform-api';
import Cookies from 'js-cookie';
import { env } from "@/src/config/env";

// Workspace roles
export type WorkspaceRole = 'owner' | 'admin' | 'member';

// Permission strings for workspace app
export const WORKSPACE_PERMISSIONS = {
  // Apps
  'apps.read': 'apps.read',
  'apps.manage': 'apps.manage',
  
  // Settings
  'settings.read': 'settings.read',
  'settings.manage': 'settings.manage',
  
  // Users (workspace-scoped)
  'users.read': 'users.read',
  'users.manage': 'users.manage',
  
  // Chat (always available)
  'chat.read': 'chat.read',
  'chat.write': 'chat.write',
  
  // Knowledge Assistant
  'knowledge.read': 'knowledge.read',
  'knowledge.manage': 'knowledge.manage',
  
  // Assistants (Playbooks)
  'assistants.read': 'assistants.read',
  'assistants.manage': 'assistants.manage',
} as const;

type PermissionString = typeof WORKSPACE_PERMISSIONS[keyof typeof WORKSPACE_PERMISSIONS];

interface UseWorkspacePermissionsReturn {
  user: AuthMeResponse | null;
  roles: WorkspaceRole[];
  permissions: string[];
  hasPermissions: (requiredPermissions: string | string[]) => boolean;
  isLoading: boolean;
}

/**
 * Hook to get workspace permissions based on user roles
 * Maps workspace roles (Owner/Admin/Member) to permissions
 */
export function useWorkspacePermissions(): UseWorkspacePermissionsReturn {
  const [user, setUser] = useState<AuthMeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user info
  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Check if access token or refresh token exists before making request
        const accessToken = Cookies.get('access_token');
        const refreshToken = Cookies.get('refresh_token');
        if (!accessToken && !refreshToken) {
          setIsLoading(false);
          setUser(null);
          return;
        }

        const apiUrl = (env.API_URL || 'http://localhost:8000').replace(/\/$/, '');
        // Construct API base URL - handle both cases where API_URL includes /api/v1 or not
        const baseUrl = apiUrl.includes('/api/v1') ? apiUrl : `${apiUrl}/api/v1`;

        // Refresh token function
        const refreshAccessToken = async (): Promise<string | null> => {
          try {
            const refreshTokenValue = Cookies.get('refresh_token');
            if (!refreshTokenValue) {
              return null;
            }

            const response = await fetch(`${baseUrl}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refresh_token: refreshTokenValue }),
              credentials: 'include',
            });

            if (!response.ok) {
              return null;
            }

            const data = await response.json();
            const newAccessToken = data?.access_token;

            if (newAccessToken) {
              Cookies.set('access_token', newAccessToken, {
                expires: 7,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
              });
              return newAccessToken;
            }

            return null;
          } catch (error) {
            console.error('Token refresh error:', error);
            return null;
          }
        };

        const fetchClient = createFetchClient({
          apiUrl: baseUrl,
          enableRetry: true,
          maxRetries: 1,
          getAuthToken: () => Cookies.get('access_token') || null,
          refreshToken: refreshAccessToken,
          onAuthError: () => {
            // Handle auth error gracefully - don't redirect as this is a hook
            console.error('Auth error in useWorkspacePermissions');
            setUser(null);
          },
        });
        const authClient = createAuthClient(fetchClient);
        const userData = await authClient.getAuthMe();
        setUser(userData);
      } catch (error) {
        console.error('Failed to fetch user info:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Extract roles from user
  const roles = useMemo<WorkspaceRole[]>(() => {
    if (!user?.roles) return [];
    
    // Map backend role names to workspace roles
    // Backend might return: "owner", "admin", "member" or full role names
    return user.roles
      .map(role => {
        const lowerRole = role.toLowerCase();
        if (lowerRole.includes('owner')) return 'owner';
        if (lowerRole.includes('admin')) return 'admin';
        if (lowerRole.includes('member')) return 'member';
        return null;
      })
      .filter((role): role is WorkspaceRole => role !== null);
  }, [user]);

  // Map roles to permissions
  const permissions = useMemo<string[]>(() => {
    const perms: string[] = [];

    // Owner: All permissions
    if (roles.includes('owner')) {
      return Object.values(WORKSPACE_PERMISSIONS);
    }

    // Admin: Most permissions except some account-level operations
    if (roles.includes('admin')) {
      perms.push(
        WORKSPACE_PERMISSIONS['apps.read'],
        WORKSPACE_PERMISSIONS['apps.manage'],
        WORKSPACE_PERMISSIONS['settings.read'],
        WORKSPACE_PERMISSIONS['settings.manage'],
        WORKSPACE_PERMISSIONS['users.read'],
        WORKSPACE_PERMISSIONS['users.manage'],
        WORKSPACE_PERMISSIONS['chat.read'],
        WORKSPACE_PERMISSIONS['chat.write'],
        WORKSPACE_PERMISSIONS['knowledge.read'],
        WORKSPACE_PERMISSIONS['knowledge.manage'],
        WORKSPACE_PERMISSIONS['assistants.read'],
        WORKSPACE_PERMISSIONS['assistants.manage'],
      );
      return perms;
    }

    // Member: Read-only permissions
    if (roles.includes('member')) {
      perms.push(
        WORKSPACE_PERMISSIONS['apps.read'],
        WORKSPACE_PERMISSIONS['settings.read'],
        WORKSPACE_PERMISSIONS['users.read'],
        WORKSPACE_PERMISSIONS['chat.read'],
        WORKSPACE_PERMISSIONS['chat.write'],
        WORKSPACE_PERMISSIONS['knowledge.read'],
        WORKSPACE_PERMISSIONS['assistants.read'],
      );
      return perms;
    }

    // Default: No permissions (shouldn't happen, but safe fallback)
    return perms;
  }, [roles]);

  // Check if user has required permissions
  const hasPermissions = useMemo(
    () => (requiredPermissions: string | string[]): boolean => {
      if (isLoading || !user) return false;

      const required = Array.isArray(requiredPermissions)
        ? requiredPermissions
        : [requiredPermissions];

      // Check if user has all required permissions
      return required.every(perm => permissions.includes(perm));
    },
    [permissions, isLoading, user]
  );

  return {
    user,
    roles,
    permissions,
    hasPermissions,
    isLoading,
  };
}

