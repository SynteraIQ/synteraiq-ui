/**
 * Playbook types - Backend-Driven Navigation
 * 
 * Playbooks are universal containers for business process automation.
 * Standard products (CapExIQ, FieldIQ, KnowledgeIQ) are playbooks.
 * Custom automations (UCR, Cash Flow, etc.) are also playbooks.
 */

export interface PlaybookSubModule {
  id: string;
  label: string;
  route: string;
  icon?: string;
  required_permission?: string;
  description?: string;
}

export interface PlaybookNavigation {
  route_base: string;
  sub_modules: PlaybookSubModule[];
  default_route: string;
  admin_route?: string;
}

export interface Playbook {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  domain: string;  // "Finance", "Engineering", "Knowledge", or custom
  category: string;  // "capital_expenditure", "field_operations", etc.
  route_base: string;  // "finance/capex", "engineering/field", etc.
  navigation: PlaybookNavigation;  // Full navigation structure from backend
  version: string;

  // Fiscal Year (from backend)
  current_fiscal_year: number;  // Current fiscal year (e.g., 2026)
  current_fiscal_year_display: string;  // Formatted fiscal year (e.g., "FY2026")
  fiscal_years: number[];  // List of fiscal years (e.g., [2024, 2025, 2026, 2027, 2028])

  // Metadata
  playbook_type?: 'standard_product' | 'custom';
  requires_license?: boolean;
  status?: string;
}

export interface PlaybooksResponse {
  products: Playbook[];
}

