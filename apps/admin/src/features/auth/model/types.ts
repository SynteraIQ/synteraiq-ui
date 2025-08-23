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
export type LoginResponse = components['schemas']['LoginResponse'];
export type TokenResponse = components['schemas']['TokenResponse'];

// Account Types
export type AccountResponse = components['schemas']['AccountResponse'];
export type CreateAccountRequest = components['schemas']['CreateAccountRequest'];
export type CreateAccountResponse = components['schemas']['CreateAccountResponse'];
export type UpdateAccountRequest = components['schemas']['UpdateAccountRequest'];

// ============================================================================
// Application-Specific Types
// ============================================================================

/**
 * User information stored in the application
 */
export interface UserInfo {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  account_id: string;
  account_slug: string;
  account_name?: string;
  workspace_id?: string | null;
  workspace_slug?: string | null;
  status?: string;
  roles?: string[];
}

/**
 * Authentication state
 */
export interface AuthState {
  isAuthenticated: boolean;
  user: UserInfo | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

/**
 * Quick login response (for development)
 * Maps directly to LoginResponse from backend
 */
export type QuickLoginResponse = LoginResponse;

/**
 * Quick login parameters
 */
export interface QuickLoginParams {
  email?: string;
}

/**
 * Authentication context value
 */
export interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  quickLogin: () => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

/**
 * JWT Token payload
 */
export interface TokenPayload {
  sub: string;  // user_id
  email: string;
  account_id: string;
  account_slug: string;
  exp: number;
  iat: number;
}

/**
 * User tier for feature access
 */
export enum UserTier {
  TIER_1 = 'tier_1',
  TIER_2 = 'tier_2',
  TIER_3 = 'tier_3',
  ADMIN = 'admin'
}

/**
 * Auth service response
 */
export interface AuthResponse {
  success: boolean;
  access_token: string;
  token_type: string;
  user: UserInfo;
  account?: {
    id: string;
    slug: string;
    name?: string;
  };
  workspace?: {
    id: string;
    slug: string;
    name?: string;
  } | null;
  roles?: string[];
}