/**
 * Playbook types - Phase 1 (Minimal)
 * 
 * Playbooks are universal containers for business process automation.
 * Standard products (CapExIQ, FieldIQ, KnowledgeIQ) are playbooks.
 * Custom automations (UCR, Cash Flow, etc.) are also playbooks.
 */

export interface Playbook {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  domain: string;  // "Finance", "Engineering", "Knowledge", or custom
  category: string;  // "capital_expenditure", "field_operations", etc.
  route_base: string;  // "finance/capex", "engineering/field", etc.
  version: string;
  
  // Metadata (not used in Phase 1, but may be returned)
  playbook_type?: 'standard_product' | 'custom';
  requires_license?: boolean;
  status?: string;
}

export interface PlaybooksResponse {
  products: Playbook[];
}

