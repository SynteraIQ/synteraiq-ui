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
  password?: string;       // Required for regular signup: Min 8 chars, must include uppercase, lowercase, and number
  first_name?: string;     // Optional: User's first name
  last_name?: string;
  company_name?: string;   // Optional: User's last name

  // Azure SSO fields (for Azure signup)
  azure_token?: string;    // Azure ID token
  azure_id?: string;       // Azure user ID
  tenant_id?: string;      // Azure tenant ID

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
  user?: {  // User data might be separate in signup response
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    roles: string[];
    permissions: string[];
  };
  iq_modules?: IQModulesData;  // IQ modules included in signup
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
    /** Department IDs the user can access (from department membership). Empty = admin sees all. */
    accessible_department_ids?: string[];
  };
  message: string;
  timestamp?: string;
}

/**
 * Login response with nested user, account, workspace data, and IQ modules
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
  iq_modules?: IQModulesData;  // IQ modules included in login
}

export interface AccountSettings {
  currency: string;          // "INR" | "USD" | "EUR" | "GBP"
  currency_symbol: string;   // "₹" | "$" | "€" | "£"
  timezone: string;          // "Asia/Kolkata" | "America/New_York"
  locale: string;            // "en-IN" | "en-US"
  number_format: string;     // "indian" | "international" | "absolute" (derived from currency)
  currency_unit: string;     // "lakhs" | "absolute" | "millions" (derived from currency)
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
  account_settings?: AccountSettings;  // Account settings for formatting
  /** Department IDs the user can access (from department membership). Empty = admin sees all. */
  accessible_department_ids?: string[];
}

/**
 * Quick login response (for development)
 * Maps directly to LoginResponse from backend
 */
export type QuickLoginResponse = LoginResponse;


// IQ Modules Types
export interface IQModule {
  id: string;
  name: string;
  description: string;
  slug: string;
  icon: string;
  status: 'active' | 'in_development' | 'coming_soon';
  enabled: boolean;
  category: 'product' | 'platform';
  layer?: 'essentials' | 'productivity' | 'integrations' | null;
  features: string[];
  required_permissions: string[];
  quick_actions: QuickAction[];
  requires_workspace: boolean;  // Product modules require workspace
  deployments: WorkspaceDeployment[];  // Which workspaces have this module enabled
  can_activate?: boolean;  // Backend permission to activate
  can_access?: boolean;    // Backend permission to access
  can_setup?: boolean;     // Backend permission to setup/configure
  setup_required?: boolean;  // Backend flag for setup requirement
}

export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  href: string;
  required_permission: string | null;
}

export interface WorkspaceDeployment {
  workspace_id: string;
  workspace_name: string;
  enabled: boolean;
  setup_completed: boolean;
}

export interface AvailableWorkspace {
  id: string;
  name: string;
  slug: string;
  description?: string;
  enabled_modules?: string[];
  is_default?: boolean;
  member_count?: number;
  joined_at?: string;
  settings?: {
    enabled_modules?: string[];
    default_currency?: string;
    timezone?: string;
  };
}

export interface IQModulesData {
  modules: IQModule[];
  platform_features: any[];
  metadata: {
    version: string;
    last_updated: string;
    total_modules: number;
    active_modules: number;
    categories: {
      product: number;
      platform: number;
    };
  };
  workspace_context: {
    workspace_id: string | null;
    workspace_name?: string;
    workspace_slug?: string;
    enabled_modules: string[];
    account_slug: string;
  };
  user_context: {
    has_permissions: boolean;
    user_id: string;
  };
  available_workspaces?: AvailableWorkspace[];  // List of all workspaces user has access to
}

export interface LogoutResponse {
  message: string;
  logged_out: boolean;
}