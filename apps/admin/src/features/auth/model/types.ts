/**
 * Auth Feature Types
 * 
 * This file:
 * 1. Re-exports backend types from generated-types.ts (auto-generated from OpenAPI)
 * 2. Defines frontend-specific types (UI state, context, etc.)
 * 
 * DO NOT edit generated-types.ts - it's auto-generated
 * DO edit this file to add new frontend types or re-export backend types
 */

import type { components } from './generated-types';

// ============================================================================
// Generated Types from OpenAPI
// ============================================================================

// Auth Request/Response Types
export type LoginRequest = components['schemas']['LoginRequest'];
export type TokenResponse = components['schemas']['TokenResponse'];


// Account Types
export type AccountResponse = components['schemas']['AccountResponse'];
export type CreateAccountRequest = components['schemas']['CreateAccountRequest'];
export type CreateAccountResponse = components['schemas']['CreateAccountResponse'];
export type UpdateAccountRequest = components['schemas']['UpdateAccountRequest'];

// ============================================================================
// Application-Specific Types
// ============================================================================


export interface SignupRequest {
  email: string;           // Required: User's email address
  password: string;        // Required: Min 8 chars, must include uppercase, lowercase, and number
  first_name?: string;     // Optional: User's first name
  last_name?: string;
  company_name?: string;     // Optional: User's last name

  // Optional: Regional settings (auto-detected if not provided)
  country?: string;        // ISO 3166-1 alpha-3 (e.g., "USA", "IND")
  currency?: string;       // ISO 4217 (e.g., "USD", "INR")
  timezone?: string;       // IANA timezone (e.g., "America/New_York", "Asia/Kolkata")
  language?: string;       // Language code (e.g., "en-US", "en-IN")
}

export interface SignupResponse {
  success: boolean;
  data: {
    account: {
      id: string;
      name: string;
      display_name: string;
      slug: string;
      description: string | null;
      type: string;
      status: string;
      subscription_tier: string;
      created_at: string;
      updated_at: string;
      country: string;
      currency: string;
      timezone: string;
      language: string;
    };
    tokens: {
      access_token: string;   // JWT access token (expires in 30 minutes)
    };
    rbac_summary: {
      permissions_created: number;
      permissions: string[];
      roles_created: number;
      admin_role_assigned: boolean;
      admin_role_id: string | null;
    };
    user_roles: string[];
    user_permissions: string[];
  };
  message: string;
}

export type RefreshTokenRequest = {
  refresh_token: string;
}

export type RefreshTokenResponse = {
  access_token: string;
  expires_in: number;
}

export interface AuthMeResponse {
  success: boolean;
  data: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    account?: {
      id: string;
      slug: string;
      name?: string;
      status?: string;
    };
    current_workspace_id?: string;  // Active workspace from JWT
    default_workspace_id?: string;  // User's default workspace
    roles: string[];
    permissions: string[];
  };
  message: string;
  timestamp: string;
}

/**
 * Login response with nested user, account, and workspace data
 */
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    roles: string[];
    permissions: string[];
  };
  account: {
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
}

export interface User {
  user_id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  account_id?: string;
  account_slug?: string;
  account_name?: string;
  account_status?: 'trial' | 'active' | 'suspended';
  workspace_id?: string;
  roles?: string[];
  permissions?: string[];
}

/**
 * Quick login response (for development)
 * Maps directly to LoginResponse from backend
 */
export type QuickLoginResponse = LoginResponse;


export interface LogoutResponse {
  message: string;
  logged_out: boolean;
}