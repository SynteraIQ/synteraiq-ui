/**
 * Workspace Apps API Client
 * 
 * This client can be used by both admin and workspace apps
 */

import type {
  ListWorkspaceAppsResponse,
  EnableAppRequest,
  EnableAppResponse,
  DisableAppResponse,
  HighLevelStatus,
  HighLevelDeeplinksResponse,
} from './types';

export type FetchClient = (endpoint: string, options?: RequestInit) => Promise<Response>;

/**
 * Create workspace apps API client functions
 */
export function createWorkspaceAppsClient(fetchClient: FetchClient) {
  return {
    /**
     * List workspace apps
     */
    async listWorkspaceApps(): Promise<ListWorkspaceAppsResponse> {
      const response = await fetchClient('/me/apps');
      return response.json();
    },

    /**
     * Enable an app
     */
    async enableApp(
      appSlug: string,
      request?: EnableAppRequest
    ): Promise<EnableAppResponse> {
      const response = await fetchClient(`/me/apps/${appSlug}/enable`, {
        method: 'POST',
        body: JSON.stringify(request || {}),
      });
      const data = await response.json();
      return data;
    },

    /**
     * Disable an app
     */
    async disableApp(appSlug: string): Promise<DisableAppResponse> {
      const response = await fetchClient(`/me/apps/${appSlug}/disable`, {
        method: 'POST',
      });
      const data = await response.json();
      return data;
    },

    /**
     * Get HighLevel status
     */
    async getHighLevelStatus(): Promise<HighLevelStatus> {
      const response = await fetchClient('/me/apps/highlevel/status');
      return response.json();
    },

    /**
     * Get HighLevel deeplinks
     */
    async getHighLevelDeeplinks(): Promise<HighLevelDeeplinksResponse> {
      const response = await fetchClient('/me/apps/highlevel/deeplinks');
      return response.json();
    },
  };
}

