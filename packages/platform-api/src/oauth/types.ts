/**
 * OAuth Types
 * 
 * Generic types for OAuth providers (Google, Microsoft, etc.)
 */

export type OAuthProvider = 'google' | 'microsoft';

export interface OAuthTokens {
  accessToken: string;
  idToken?: string;
  refreshToken?: string;
  expiresOn?: Date;
}

export interface BackendAuthTokens {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  expires_in?: number;
}

export interface OAuthUserInfo {
  id: string;
  email: string;
  name: string;
  first_name?: string;
  last_name?: string;
  tenantId?: string; // For Microsoft
}

export interface BackendAuthResponse {
  success: true;
  user_exists: boolean;
  access_token?: string;
  refresh_token?: string;
  token_type?: string;
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    roles?: string[];
    permissions?: string[];
  };
  account?: {
    id: string;
    slug: string;
    name?: string;
    status?: string;
  };
  workspace?: {
    id: string;
    slug: string;
    name?: string;
  };
  user_details?: {
    email: string;
    first_name: string;
    last_name: string;
    azure_id?: string;
    tenant_id?: string;
    google_id?: string;
    display_name: string;
  };
  registration_required?: boolean;
  message?: string;
}

export interface OAuthConfig {
  clientId: string;
  redirectUri: string;
  backendUrl: string;
  scopes?: string[];
  // Provider-specific config
  authority?: string; // For Microsoft
  tenantId?: string; // For Microsoft
}

