/**
 * Workspace Apps API Client
 */

import { fetchClient } from '@/src/features/platform/common/utils/api-client';

export interface WorkspaceApp {
  id: string;
  app_slug: string;
  status: 'enabled' | 'disabled' | 'error';
  config: Record<string, any>;
}

export interface ListWorkspaceAppsResponse {
  apps: WorkspaceApp[];
  available_apps: string[];
}

export interface EnableAppRequest {
  api_token?: string;
}

export interface EnableAppResponse {
  app: WorkspaceApp;
  message: string;
}

export interface DisableAppResponse {
  message: string;
}

export interface HighLevelStatus {
  enabled: boolean;
  status: string;
  location_id?: string;
  api_base?: string;
  mode?: string;
}

export interface HighLevelDeeplink {
  name: string;
  url: string;
  description?: string;
}

export interface HighLevelDeeplinksResponse {
  deeplinks: HighLevelDeeplink[];
}

/**
 * List workspace apps
 */
export async function listWorkspaceApps(): Promise<ListWorkspaceAppsResponse> {
  const response = await fetchClient('/api/v1/me/apps');
  if (!response.ok) {
    throw new Error('Failed to list workspace apps');
  }
  return response.json();
}

/**
 * Enable an app
 */
export async function enableApp(
  appSlug: string,
  request?: EnableAppRequest
): Promise<EnableAppResponse> {
  const response = await fetchClient(`/api/v1/me/apps/${appSlug}/enable`, {
    method: 'POST',
    body: JSON.stringify(request || {}),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Failed to enable app' }));
    throw new Error(error.detail || 'Failed to enable app');
  }
  return response.json();
}

/**
 * Disable an app
 */
export async function disableApp(appSlug: string): Promise<DisableAppResponse> {
  const response = await fetchClient(`/api/v1/me/apps/${appSlug}/disable`, {
    method: 'POST',
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Failed to disable app' }));
    throw new Error(error.detail || 'Failed to disable app');
  }
  return response.json();
}

/**
 * Get HighLevel status
 */
export async function getHighLevelStatus(): Promise<HighLevelStatus> {
  const response = await fetchClient('/api/v1/me/apps/highlevel/status');
  if (!response.ok) {
    throw new Error('Failed to get HighLevel status');
  }
  return response.json();
}

/**
 * Get HighLevel deeplinks
 */
export async function getHighLevelDeeplinks(): Promise<HighLevelDeeplinksResponse> {
  const response = await fetchClient('/api/v1/me/apps/highlevel/deeplinks');
  if (!response.ok) {
    throw new Error('Failed to get HighLevel deeplinks');
  }
  return response.json();
}

