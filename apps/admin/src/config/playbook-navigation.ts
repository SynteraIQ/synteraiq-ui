/**
 * Playbook Navigation Configuration
 * 
 * Centralized submenu tabs for all playbooks
 * 
 * This is a temporary solution - these configurations should eventually
 * come from the backend Playbook.manifest.navigation field.
 */

export interface PlaybookTab {
  id: string;
  label: string;
  route: string;
  description: string;
  icon?: string;
}

/**
 * CapExIQ Submenu Tabs
 * Used across all CapEx pages for consistent navigation
 */
export const CAPEX_SUBMENU_TABS: PlaybookTab[] = [
  { 
    id: 'insights', 
    label: 'AI Insights', 
    route: '', 
    description: 'Analytics dashboard',
    icon: 'sparkles'
  },
  { 
    id: 'aop', 
    label: 'AOP Upload', 
    route: '/aop', 
    description: 'Upload annual operating plan',
    icon: 'upload'
  },
  { 
    id: 'projects', 
    label: 'Projects', 
    route: '/projects', 
    description: 'Track projects',
    icon: 'folder'
  },
  { 
    id: 'proposals', 
    label: 'Proposals', 
    route: '/proposals', 
    description: 'Manage proposals',
    icon: 'file-text'
  },
  { 
    id: 'approvals', 
    label: 'Approvals', 
    route: '/approvals', 
    description: 'Review approvals',
    icon: 'check-circle'
  },
  { 
    id: 'cross-utilization', 
    label: 'Cross-Utilization', 
    route: '/cross-utilization', 
    description: 'Budget reallocation requests',
    icon: 'arrow-right-left'
  },
  { 
    id: 'approval-chains', 
    label: 'Approval Chains', 
    route: '/approval-chains', 
    description: 'Manage reusable approval sequences',
    icon: 'git-branch'
  },
  { 
    id: 'approval-thresholds', 
    label: 'Approval Thresholds', 
    route: '/approval-thresholds', 
    description: 'Configure approval rules',
    icon: 'shield'
  },
  { 
    id: 'upload', 
    label: 'Upload', 
    route: '/upload', 
    description: 'Upload & manage CapEx documents',
    icon: 'upload'
  },
  { 
    id: 'ask', 
    label: 'Ask', 
    route: '/ask', 
    description: 'Ask questions about CapEx',
    icon: 'message-circle'
  },
  {
    id: 'workflow-definitions',
    label: 'Workflow Definitions',
    route: '/workflow',
    description: 'Design & manage workflow templates',
    icon: 'file-code'
  },
  {
    id: 'workflow-runs',
    label: 'Workflow Runs',
    route: '/workflow/runs',
    description: 'View workflow execution history',
    icon: 'play-circle'
  },
];

/**
 * FieldIQ Submenu Tabs
 * TODO: Add when implementing Field Operations
 */
export const FIELD_SUBMENU_TABS: PlaybookTab[] = [];

/**
 * KnowledgeIQ Submenu Tabs
 * TODO: Add when implementing Knowledge Management
 */
export const KNOWLEDGE_SUBMENU_TABS: PlaybookTab[] = [];

/**
 * Get submenu tabs for a playbook by code
 */
export const getPlaybookSubMenuTabs = (playbookCode: string): PlaybookTab[] => {
  switch (playbookCode.toUpperCase()) {
    case 'CAPEX':
      return CAPEX_SUBMENU_TABS;
    case 'FIELD':
      return FIELD_SUBMENU_TABS;
    case 'KNOWLEDGE':
      return KNOWLEDGE_SUBMENU_TABS;
    default:
      return [];
  }
};

