/**
 * Feature Flags Types
 * 
 * Type definitions for feature flag management system
 */

export interface FeatureFlag {
  id: string;
  flag_name: string;
  enabled: boolean;
  description?: string;
  scope_level: 'global' | 'account' | 'workspace';
  workspace_id?: string;
  account_id?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  created_by?: string;
  updated_by?: string;
}

export interface FeatureFlagUpdate {
  flag_name: string;
  enabled: boolean;
  workspace_id?: string;
  account_id?: string;
  description?: string;
  reason?: string;
}

export interface FeatureFlagAuditLog {
  id: string;
  feature_flag_id: string;
  flag_name: string;
  action: 'created' | 'updated' | 'deleted' | 'enabled' | 'disabled';
  old_value?: boolean;
  new_value?: boolean;
  workspace_id?: string;
  account_id?: string;
  changed_by?: string;
  changed_at: string;
  change_reason?: string;
  metadata?: Record<string, any>;
}

export interface AllFeatureFlags {
  [key: string]: boolean;
}

export interface FeatureFlagConfig {
  flags: AllFeatureFlags;
  metadata: {
    source: string;
    prefix: string;
    example: string;
  };
  categories: {
    [category: string]: string[];
  };
}

export type FeatureFlagCategory = 
  | 'notifications'
  | 'ai_features'
  | 'iq_modules'
  | 'workflows'
  | 'security'
  | 'advanced';

export interface FeatureFlagWithMeta {
  name: string;
  enabled: boolean;
  category: FeatureFlagCategory;
  description: string;
  hasOverride?: boolean;
  overrideLevel?: 'global' | 'account' | 'workspace';
}

