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


export type SignupRequest = {
    email: string;
    password: string;
}

export type SignupResponse = {
    success: boolean;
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
    first_name: string;
    last_name: string;
    account_id: string;
    workspace_id: string;
    roles: string[];
    permissions: string[];
    accounts: {
      id: string;
      name: string;
      slug: string;
    }[];
  };
  message: string;
  timestamp: string;
}

/**
 * Auth response stored in the application
 */
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  account_id: string;
  account_slug: string;
  account_name: string;
  workspace_id: string;
  workspace_slug: string;
  workspace_name: string;
}

export interface User {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  account_id: string;
  workspace_id: string;
  roles: string[];
  permissions: string[];
  is_onboarded: boolean;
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