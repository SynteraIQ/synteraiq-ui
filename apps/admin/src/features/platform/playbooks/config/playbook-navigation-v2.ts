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
import { PERMISSIONS } from '@synteraiq/compliance-iq';

/**
 * CapExIQ Submenu Tabs (V2)
 * Order: Setup → Workflow → Tracking (Overview hidden)
 *
 * Phase 1: Setup & Planning
 * - AOP: Upload Annual Operating Plan data
 * - Projects: View and manage all projects (includes portfolio summary; Budget tab removed from nav)
 * - Approval Chains: Configure DOP (Delegation of Power)
 *
 * Phase 2: Workflow
 * - Proposals: Create funding requests
 * - Approvals: Approve/track proposals
 *
 * Phase 3: Tracking & Optimization
 * - Cross-Utilization: hidden from menu (route still available if needed)
 */
export const CAPEX_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [
  // Setup & Planning
  {
    id: 'aop',
    label: 'AOP',
    route: '/aop',
    type: 'link',
    requiredPermissions: [
      PERMISSIONS.CAPEX_PROJECT.CREATE,
      PERMISSIONS.CAPEX_PROJECT.UPLOAD,
      PERMISSIONS.CAPEX_PROJECT.ADMIN,
      PERMISSIONS.ACCOUNT.ADMIN,
      PERMISSIONS.SYSTEM.ADMIN,
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    route: '/projects',
    type: 'link',
    requiredPermissions: [
      PERMISSIONS.CAPEX_PROJECT.READ,
      PERMISSIONS.CAPEX_PROJECT.CREATE,
      PERMISSIONS.CAPEX_PROJECT.ADMIN,
      PERMISSIONS.ACCOUNT.ADMIN,
      PERMISSIONS.SYSTEM.ADMIN,
    ],
  },
  {
    id: 'approval-chains',
    label: 'Approval Chains',
    route: '/approval-matrices',
    type: 'link',
    requiredPermissions: [
      PERMISSIONS.CAPEX_PROJECT.CREATE,
      PERMISSIONS.CAPEX_PROJECT.UPLOAD,
      PERMISSIONS.CAPEX_PROJECT.ADMIN,
      PERMISSIONS.ACCOUNT.ADMIN,
      PERMISSIONS.SYSTEM.ADMIN,
    ],
  },
  // Workflow
  {
    id: 'proposals',
    label: 'Proposals',
    route: '/proposals',
    type: 'link',
    requiredPermissions: [
      PERMISSIONS.CAPEX_PROPOSAL.READ,
      PERMISSIONS.CAPEX_PROPOSAL.CREATE,
      PERMISSIONS.CAPEX_APPROVAL.APPROVE,
      PERMISSIONS.ACCOUNT.ADMIN,
      PERMISSIONS.SYSTEM.ADMIN,
    ],
  },
  {
    id: 'approvals',
    label: 'Approvals',
    route: '/approvals',
    type: 'link'
    // READ permissions removed - all authenticated users can view
  }
  // Cross-Utilization: hidden from CapEx assistant menu
];

/**
 * FieldIQ Submenu Tabs (V2)
 * TODO: Add when implementing Field Operations
 */
export const FIELD_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [];

/**
 * KnowledgeIQ Submenu Tabs (V2)
 * Routes are relative to the Knowledge app base: `/{slug}/knowledge` (not under /playbooks).
 *
 * Canonical horizontal tabs: Insights (root), Library, Search, Upload, Ask → ask-v2, Review, Feedback.
 * Legacy `ask`, `ask-all`, `ask-segs` app routes are removed; bookmarks hit Next redirects to ask-v2.
 */
export const KNOWLEDGE_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [
  {
    id: 'insights',
    label: 'AI Insights',
    route: '',
    type: 'link',
  },
  {
    id: 'library',
    label: 'Library',
    route: '/documents-library',
    type: 'link',
  },
  {
    id: 'search',
    label: 'Search',
    route: '/search',
    type: 'link',
  },
  {
    id: 'upload',
    label: 'Upload',
    route: '/upload',
    type: 'link',
  },
  {
    id: 'ask',
    label: 'Ask',
    route: '/ask-v2',
    type: 'link',
  },
  {
    id: 'review',
    label: 'Review',
    route: '/review',
    type: 'link',
  },
  {
    id: 'feedback',
    label: 'Feedback',
    route: '/feedback',
    type: 'link',
  },
];

/** Shape expected by design-system `PlaybookSubNav` (horizontal tabs, no dropdowns). */
export interface SimplePlaybookSubNavTab {
  id: string;
  label: string;
  route: string;
  description?: string;
}

/**
 * Maps V2 playbook submenu tabs to the simpler `PlaybookSubNav` tab list (link rows only).
 */
export function toSimplePlaybookSubNavTabs(tabs: PlaybookSubNavTab[]): SimplePlaybookSubNavTab[] {
  return tabs
    .filter((t) => t.type !== 'dropdown' && t.route !== undefined)
    .map((t) => ({
      id: t.id,
      label: t.label,
      route: t.route ?? '',
    }));
}

/** Precomputed tabs for Knowledge pages using `PlaybookSubNav`. */
export const KNOWLEDGE_SIMPLE_SUBNAV_TABS = toSimplePlaybookSubNavTabs(KNOWLEDGE_SUBMENU_TABS_V2);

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

