/**
 * Workspace Apps API Client
 * 
 * Uses the shared platform-api package
 */

import { createWorkspaceAppsClient, createFetchClient } from '@synteraiq/platform-api';
import type {
  ListWorkspaceAppsResponse,
  EnableAppRequest,
  EnableAppResponse,
  DisableAppResponse,
  HighLevelStatus,
  HighLevelDeeplinksResponse,
} from '@synteraiq/platform-api';
import Cookies from 'js-cookie';
import { env } from "@/src/config/env";

const API_URL = (env.API_URL || 'http://localhost:8000').replace(/\/$/, '');
// Construct API base URL - handle both cases where API_URL includes /api/v1 or not
const API_BASE_URL = API_URL.includes('/api/v1') ? API_URL : `${API_URL}/api/v1`;

/**
 * Refresh access token using refresh token from cookies
 */
async function refreshAccessToken(): Promise<string | null> {
  try {
    const refreshToken = Cookies.get('refresh_token');
    if (!refreshToken) {
      console.error('Refresh token not found');
      return null;
    }

    // Call refresh endpoint
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      credentials: 'include', // Include cookies
    });

    if (!response.ok) {
      console.error('Token refresh failed:', response.status);
      return null;
    }

    const data = await response.json();
    const newAccessToken = data?.access_token;

    if (newAccessToken) {
      // Update access_token cookie (same settings as login)
      Cookies.set('access_token', newAccessToken, {
        expires: 7, // 7 days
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
}

// Create fetch client with enhanced features
// Uses cookie-based auth - reads access_token from cookies and adds to Authorization header
// Automatically refreshes token on 401 errors
const fetchClient = createFetchClient({
  apiUrl: API_BASE_URL,
  defaultTimeout: 60000, // 60 second timeout
  enableRetry: true, // Enable automatic token refresh on 401
  maxRetries: 1, // Retry once after refresh
  getAuthToken: () => {
    // Read access token from cookies
    return Cookies.get('access_token') || null;
  },
  refreshToken: refreshAccessToken, // Function to refresh access token
  onAuthError: () => {
    // Redirect to login on auth error (after refresh fails)
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  },
  // Toast notifications can be added here if workspace app has a toast library
  // showToast: (message, options) => { /* implement toast */ },
});

// Create workspace apps client
const workspaceAppsClient = createWorkspaceAppsClient(fetchClient);

// Re-export types for convenience (same interface as before for easy migration)
export type {
  WorkspaceApp,
  ListWorkspaceAppsResponse,
  EnableAppRequest,
  EnableAppResponse,
  DisableAppResponse,
  HighLevelStatus,
  HighLevelDeeplink,
  HighLevelDeeplinksResponse,
} from '@synteraiq/platform-api';

export const listWorkspaceApps = workspaceAppsClient.listWorkspaceApps;
export const enableApp = workspaceAppsClient.enableApp;
export const disableApp = workspaceAppsClient.disableApp;
export const getHighLevelStatus = workspaceAppsClient.getHighLevelStatus;
export const getHighLevelDeeplinks = workspaceAppsClient.getHighLevelDeeplinks;
