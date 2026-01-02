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

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create fetch client (cookie-based auth - cookies sent automatically)
const fetchClient = createFetchClient({
  apiUrl: API_URL,
  onAuthError: () => {
    // Redirect to login on auth error
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  },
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
