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
 * - AOP: Upload Annual Operating Plan data
 * - Projects: View and manage all projects
 * - Budget: Monitor spend vs. plan
 * - Approval Chains: Configure DOP (Delegation of Power)
 *
 * Phase 2: Workflow
 * - Proposals: Create funding requests
 * - Approvals: Approve/track proposals
 *
 * Phase 3: Tracking & Optimization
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
    id: 'aop',
    label: 'AOP',
    route: '/aop',
    type: 'link'
    // READ permissions removed - all authenticated users can view
  },
  {
    id: 'projects',
    label: 'Projects',
    route: '/projects',
    type: 'link'
    // READ permissions removed - all authenticated users can view
  },
  {
    id: 'budget',
    label: 'Budget',
    route: '/budget',
    type: 'link'
    // READ permissions removed - all authenticated users can view
  },
  {
    id: 'approval-chains',
    label: 'Approval Chains',
    route: '/approval-matrices',
    type: 'link'
    // READ permissions removed - all authenticated users can view
  },
  // Workflow
  {
    id: 'proposals',
    label: 'Proposals',
    route: '/proposals',
    type: 'link'
    // READ permissions removed - all authenticated users can view
  },
  {
    id: 'approvals',
    label: 'Approvals',
    route: '/approvals',
    type: 'link'
    // READ permissions removed - all authenticated users can view
  },
  // Tracking & Optimization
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

