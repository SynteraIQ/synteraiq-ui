/**
 * Playbook Navigation Utilities
 *
 * Generate dynamic navigation from playbook manifest
 * Falls back to default navigation if manifest.navigation is not defined
 */

import type { PlaybookNavigationTab } from '@synteraiq/compliance-iq';

/**
 * Default CapEx navigation structure with workflow submenus
 */
const DEFAULT_CAPEX_NAVIGATION: PlaybookNavigationTab[] = [
  {
    id: 'insights',
    label: 'AI Insights',
    route: '',
    description: 'Analytics dashboard',
    icon: 'sparkles',
  },
  {
    id: 'aop',
    label: 'AOP Upload',
    route: '/aop',
    description: 'Upload annual operating plan',
    icon: 'upload',
  },
  {
    id: 'projects',
    label: 'Projects',
    route: '/projects',
    description: 'Track projects',
    icon: 'folder',
  },
  {
    id: 'proposals',
    label: 'Proposals',
    route: '/proposals',
    description: 'Manage proposals',
    icon: 'file-text',
  },
  {
    id: 'approvals',
    label: 'Approvals',
    route: '/approvals',
    description: 'Review approvals',
    icon: 'check-circle',
  },
  {
    id: 'upload',
    label: 'Upload',
    route: '/upload',
    description: 'Upload & manage CapEx documents',
    icon: 'upload',
  },
  {
    id: 'ask',
    label: 'Ask',
    route: '/ask',
    description: 'Ask questions about CapEx',
    icon: 'message-circle',
  },
  {
    id: 'workflow',
    label: 'Workflow',
    route: '/workflow',
    description: 'Manage workflows',
    icon: 'git-branch',
    children: [
      {
        id: 'workflow-definitions',
        label: 'Definitions',
        route: '/workflow',
        description: 'Workflow definitions and templates',
        icon: 'file-code',
      },
      {
        id: 'workflow-runs',
        label: 'Runs',
        route: '/workflow/runs',
        description: 'Workflow execution history',
        icon: 'play-circle',
      },
    ],
  },
];

/**
 * Default Field Operations navigation structure
 */
const DEFAULT_FIELD_NAVIGATION: PlaybookNavigationTab[] = [
  {
    id: 'insights',
    label: 'AI Insights',
    route: '',
    description: 'Field operations dashboard',
    icon: 'sparkles',
  },
  {
    id: 'work-orders',
    label: 'Work Orders',
    route: '/work-orders',
    description: 'Manage work orders',
    icon: 'clipboard-list',
  },
  {
    id: 'assets',
    label: 'Assets',
    route: '/assets',
    description: 'Track field assets',
    icon: 'package',
  },
  {
    id: 'workflow',
    label: 'Workflow',
    route: '/workflow',
    description: 'Manage workflows',
    icon: 'git-branch',
    children: [
      {
        id: 'workflow-definitions',
        label: 'Definitions',
        route: '/workflow',
        description: 'Workflow definitions and templates',
        icon: 'file-code',
      },
      {
        id: 'workflow-runs',
        label: 'Runs',
        route: '/workflow/runs',
        description: 'Workflow execution history',
        icon: 'play-circle',
      },
    ],
  },
];

/**
 * Default Knowledge Hub navigation structure
 */
const DEFAULT_KNOWLEDGE_NAVIGATION: PlaybookNavigationTab[] = [
  {
    id: 'insights',
    label: 'AI Insights',
    route: '',
    description: 'Knowledge analytics',
    icon: 'sparkles',
  },
  {
    id: 'documents',
    label: 'Documents',
    route: '/documents',
    description: 'Browse knowledge base',
    icon: 'book-open',
  },
  {
    id: 'search',
    label: 'Search',
    route: '/search',
    description: 'Search knowledge',
    icon: 'search',
  },
  {
    id: 'ask',
    label: 'Ask',
    route: '/ask',
    description: 'Ask questions',
    icon: 'message-circle',
  },
];

/**
 * Get navigation tabs for a playbook
 *
 * Priority:
 * 1. manifest.navigation (from backend)
 * 2. Default navigation based on playbook code
 * 3. Generic fallback
 *
 * @param playbookCode - The playbook code (e.g., 'capex', 'field', 'knowledge')
 * @param manifest - Optional playbook manifest
 * @returns Array of navigation tabs
 */
export function getPlaybookNavigation(
  playbookCode: string,
  manifest?: { navigation?: PlaybookNavigationTab[] }
): PlaybookNavigationTab[] {
  // 1. Use manifest navigation if available
  if (manifest?.navigation && manifest.navigation.length > 0) {
    return manifest.navigation;
  }

  // 2. Fall back to default navigation based on playbook code
  const code = playbookCode.toLowerCase();
  switch (code) {
    case 'capex':
    case 'capex_workflow':
      return DEFAULT_CAPEX_NAVIGATION;
    case 'field':
    case 'field_operations':
      return DEFAULT_FIELD_NAVIGATION;
    case 'knowledge':
    case 'knowledgehub':
      return DEFAULT_KNOWLEDGE_NAVIGATION;
    default:
      // 3. Generic fallback for custom playbooks
      return [
        {
          id: 'insights',
          label: 'AI Insights',
          route: '',
          description: 'Dashboard',
          icon: 'sparkles',
        },
        {
          id: 'workflow',
          label: 'Workflow',
          route: '/workflow',
          description: 'Manage workflows',
          icon: 'git-branch',
          children: [
            {
              id: 'workflow-definitions',
              label: 'Definitions',
              route: '/workflow',
              description: 'Workflow definitions',
              icon: 'file-code',
            },
            {
              id: 'workflow-runs',
              label: 'Runs',
              route: '/workflow/runs',
              description: 'Workflow runs',
              icon: 'play-circle',
            },
          ],
        },
      ];
  }
}

/**
 * Check if a navigation tab has children (is a parent menu)
 */
export function hasChildren(tab: PlaybookNavigationTab): boolean {
  return Boolean(tab.children && tab.children.length > 0);
}

/**
 * Flatten navigation tree for route matching
 * Converts nested navigation into flat array for easier path matching
 */
export function flattenNavigation(tabs: PlaybookNavigationTab[]): PlaybookNavigationTab[] {
  const flattened: PlaybookNavigationTab[] = [];

  for (const tab of tabs) {
    flattened.push(tab);
    if (tab.children) {
      flattened.push(...flattenNavigation(tab.children));
    }
  }

  return flattened;
}

/**
 * Find active tab based on current route
 */
export function findActiveTab(
  tabs: PlaybookNavigationTab[],
  currentRoute: string,
  baseRoute: string
): PlaybookNavigationTab | null {
  const flattened = flattenNavigation(tabs);
  const relativePath = currentRoute.replace(baseRoute, '');

  // Exact match first
  const exactMatch = flattened.find(tab => tab.route === relativePath);
  if (exactMatch) return exactMatch;

  // Prefix match for child routes
  const prefixMatch = flattened
    .filter(tab => tab.route !== '')
    .find(tab => relativePath.startsWith(tab.route));

  return prefixMatch || null;
}
