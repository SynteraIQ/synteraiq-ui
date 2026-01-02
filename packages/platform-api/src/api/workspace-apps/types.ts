/**
 * Types for Workspace Apps API
 */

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

