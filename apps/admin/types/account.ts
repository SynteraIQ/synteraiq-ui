export interface Account {
  id: string;
  name: string;
  slug: string;
  display_name: string;
  type: string;
  status: string;
}

/**
 * Account Branding Configuration (Phase 1 White-Labeling)
 * Enables enterprise accounts to customize the platform
 */

export interface BrandingConfig {
  company_name?: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
  favicon_url?: string;
  show_powered_by?: boolean;
}

export interface UILabelsConfig {
  // Workspace terminology
  workspace?: string;
  workspaces?: string;
  workspace_lowercase?: string;
  workspaces_lowercase?: string;
  
  // Department terminology
  department?: string;
  departments?: string;
  
  // Project terminology
  project?: string;
  projects?: string;
  
  // Additional custom labels
  custom_labels?: Record<string, string>;
}

export interface SSOConfig {
  provider?: string;
  tenant_id?: string;
  auto_provision?: boolean;
  default_role?: string;
}

export interface AccountBranding {
  branding: BrandingConfig;
  ui_labels: UILabelsConfig;
  sso?: SSOConfig;
}