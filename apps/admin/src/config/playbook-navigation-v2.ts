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
 * CapExIQ Submenu Tabs (V2 - Grouped)
 * Reduced from 12 tabs to 7 with configuration dropdown
 */
export const CAPEX_SUBMENU_TABS_V2: PlaybookSubNavTab[] = [
  { 
    id: 'insights', 
    label: 'AI Insights', 
    route: '',
    type: 'link'
  },
  { 
    id: 'projects', 
    label: 'Projects', 
    route: '/projects',
    type: 'link'
  },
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
  { 
    id: 'cross-utilization', 
    label: 'Cross-Utilization', 
    route: '/cross-utilization',
    type: 'link'
  },
  { 
    id: 'upload', 
    label: 'Upload', 
    route: '/upload',
    type: 'link'
  },
  { 
    id: 'configuration', 
    label: 'Configuration',
    type: 'dropdown',
    items: [
      {
        id: 'aop',
        label: 'AOP Upload',
        route: '/aop',
        description: 'Annual operating plan'
      },
      {
        id: 'approval-chains',
        label: 'Approval Chains',
        route: '/approval-chains',
        description: 'Approval sequences'
      },
      {
        id: 'approval-thresholds',
        label: 'Approval Thresholds',
        route: '/approval-thresholds',
        description: 'Approval rules'
      },
      {
        id: 'workflow-definitions',
        label: 'Workflow Definitions',
        route: '/workflow',
        description: 'Workflow templates'
      },
      {
        id: 'workflow-runs',
        label: 'Workflow Runs',
        route: '/workflow/runs',
        description: 'Execution history'
      },
      {
        id: 'ask',
        label: 'Ask AI',
        route: '/ask',
        description: 'AI assistant'
      }
    ]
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
  switch (playbookCode.toUpperCase()) {
    case 'CAPEX':
      return CAPEX_SUBMENU_TABS_V2;
    case 'FIELD':
      return FIELD_SUBMENU_TABS_V2;
    case 'KNOWLEDGE':
      return KNOWLEDGE_SUBMENU_TABS_V2;
    default:
      return [];
  }
};

