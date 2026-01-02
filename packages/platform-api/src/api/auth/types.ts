/**
 * Types for Auth API
 */

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    workspace_id?: string;
  };
  account?: {
    id: string;
    slug: string;
    name: string;
    status: string;
  };
  workspace?: {
    id: string;
  };
}

export interface AuthMeResponse {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  account_id: string;
  account_slug?: string;
  account_name?: string;
  account_status?: string;
  workspace_id?: string;
  roles?: string[];
  permissions?: string[];
}

export interface LogoutResponse {
  message: string;
}

