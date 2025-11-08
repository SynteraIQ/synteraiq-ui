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
  group?: 'core' | 'settings' | 'ai' | 'advanced'; // For grouping in sidebar
  priority?: number; // For ordering (lower = higher priority)
}

/**
 * CapExIQ Navigation Items
 * Organized by priority and grouped for sidebar display
 */
export const CAPEX_SUBMENU_TABS: PlaybookTab[] = [
  // AI & Dashboard (Top - most used)
  {
    id: 'insights',
    label: 'Dashboard',
    route: '',
    description: 'Analytics dashboard',
    icon: 'sparkles',
    group: 'ai',
    priority: 1
  },

  // Core Workflow (Primary actions)
  {
    id: 'proposals',
    label: 'Proposals',
    route: '/proposals',
    description: 'Manage proposals',
    icon: 'file-text',
    group: 'core',
    priority: 2
  },
  {
    id: 'approvals',
    label: 'Approvals',
    route: '/approvals',
    description: 'Review approvals',
    icon: 'check-circle',
    group: 'core',
    priority: 3
  },
  {
    id: 'projects',
    label: 'Projects',
    route: '/projects',
    description: 'Track projects',
    icon: 'folder',
    group: 'core',
    priority: 4
  },

  // AI Features
  {
    id: 'ask',
    label: 'Ask AI',
    route: '/ask',
    description: 'Ask questions about CapEx',
    icon: 'message-circle',
    group: 'ai',
    priority: 5
  },
  {
    id: 'upload',
    label: 'Documents',
    route: '/upload',
    description: 'Upload & manage documents',
    icon: 'upload',
    group: 'ai',
    priority: 6
  },

  // Settings & Configuration
  {
    id: 'aop',
    label: 'AOP Upload',
    route: '/aop',
    description: 'Upload annual operating plan',
    icon: 'upload',
    group: 'settings',
    priority: 7
  },
  {
    id: 'approval-matrices',
    label: 'Approval Matrices',
    route: '/approval-matrices',
    description: 'Configure approval workflows',
    icon: 'shield',
    group: 'settings',
    priority: 8
  },
  {
    id: 'cross-utilization',
    label: 'Cross-Utilization',
    route: '/cross-utilization',
    description: 'Budget reallocation requests',
    icon: 'arrow-right-left',
    group: 'settings',
    priority: 9
  },

  // Advanced (Power users)
  {
    id: 'workflow-definitions',
    label: 'Workflows',
    route: '/workflow',
    description: 'Design workflow templates',
    icon: 'git-branch',
    group: 'advanced',
    priority: 10
  },
  {
    id: 'workflow-runs',
    label: 'Runs',
    route: '/runs',
    description: 'View workflow history',
    icon: 'play-circle',
    group: 'advanced',
    priority: 11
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

