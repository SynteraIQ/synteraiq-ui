/**
 * Playbook Navigation Configuration V2
 * 
 * Enhanced navigation supporting two-level menus with dropdowns
 * 
 * This configuration supports:
 * - Direct link tabs
 * - Dropdown tabs with grouped items
 */

import type { PlaybookSubNavTab } from '@synteraiq/design-system';

/**
 * CapExIQ Submenu Tabs (V2)
 * Order: Overview → Setup → Workflow → Tracking
 *
 * Landing: Overview (dashboard/summary)
 *
 * Phase 1: Setup & Planning
 * - Approval Chains: Configure DOP (Delegation of Power)
 * - AOP: Import Annual Operating Plan + Manage Projects (MERGED)
 *
 * Phase 2: Workflow
 * - Proposals: Create funding requests
 * - Approvals: Approve/track proposals
 *
 * Phase 3: Tracking & Optimization
 * - Budget: Monitor spend vs. plan
 * - Cross-Utilization: Share assets across organization
 */
export const CAPEX_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [
  // Landing Page
  {
    id: 'overview',
    label: 'Overview',
    route: '',
    type: 'link'
  },
  // Setup & Planning
  {
    id: 'approval-chains',
    label: 'Approval Chains',
    route: '/approval-matrices',
    type: 'link'
  },
  {
    id: 'aop',
    label: 'AOP',
    route: '/aop',
    type: 'link'
  },
  // Workflow
  {
    id: 'proposals',
    label: 'Proposals',
    route: '/proposals',
    type: 'link'
  },
  {
    id: 'approvals',
    label: 'Approvals',
    route: '/approvals',
    type: 'link'
  },
  // Tracking & Optimization
  {
    id: 'budget',
    label: 'Budget',
    type: 'dropdown',
    items: [
      {
        id: 'budget-allocations',
        label: 'Allocations',
        route: '/budget',
      },
      {
        id: 'budget-movements',
        label: 'Movements',
        route: '/budget/movements',
      }
    ]
  },
  {
    id: 'cross-utilization',
    label: 'Cross-Utilization',
    route: '/cross-utilization',
    type: 'link'
  }
];

/**
 * FieldIQ Submenu Tabs (V2)
 * TODO: Add when implementing Field Operations
 */
export const FIELD_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [];

/**
 * KnowledgeIQ Submenu Tabs (V2)
 * TODO: Add when implementing Knowledge Management
 */
export const KNOWLEDGE_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [];

/**
 * Get submenu tabs for a playbook by code (V2)
 */
export const getPlaybookSubMenuTabsV2 = (playbookCode: string): PlaybookSubNavTab[] => {
  const normalizedCode = playbookCode.toUpperCase();

  // Handle both 'CAPEX' and 'CAPEX-IQ' codes
  if (normalizedCode === 'CAPEX' || normalizedCode === 'CAPEX-IQ') {
    return CAPEX_SUBMENU_TABS_V2;
  }

  if (normalizedCode === 'FIELD' || normalizedCode === 'FIELD-IQ') {
    return FIELD_SUBMENU_TABS_V2;
  }

  if (normalizedCode === 'KNOWLEDGE' || normalizedCode === 'KNOWLEDGE-IQ') {
    return KNOWLEDGE_SUBMENU_TABS_V2;
  }

  return [];
};

