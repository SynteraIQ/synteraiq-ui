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

import type { FetchClient } from '../../utils/types';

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
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Failed to list workspace apps' }));
        const errorMessage = errorData.detail || errorData.message || 'Failed to list workspace apps';
        const error: any = new Error(errorMessage);
        error.statusCode = response.status;
        throw error;
      }
      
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
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Failed to enable app' }));
        const errorMessage = errorData.detail || errorData.message || 'Failed to enable app';
        const error: any = new Error(errorMessage);
        error.statusCode = response.status;
        throw error;
      }
      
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
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Failed to disable app' }));
        const errorMessage = errorData.detail || errorData.message || 'Failed to disable app';
        const error: any = new Error(errorMessage);
        error.statusCode = response.status;
        throw error;
      }
      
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

