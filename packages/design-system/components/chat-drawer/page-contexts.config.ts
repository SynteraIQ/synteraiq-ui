/**
 * Page Context Configurations for ChatDrawer
 * 
 * Each context defines the behavior and appearance of the ChatDrawer
 * for different pages in the application.
 */

import type { PageContext } from './chat-drawer.types';

/**
 * CapEx Proposals Page Context
 */
export const CAPEX_PROPOSALS_CONTEXT: PageContext = {
  contextType: 'capex-proposals',
  title: 'CapEx Assistant',
  suggestions: [
    'Create new proposal',
    'Check budget availability',
    'Review approval status',
    'Calculate ROI for this project',
  ],
  actions: ['Summarize proposals', 'Find similar projects', 'Compare options'],
  agent: 'capex-agent',
  apiUrl: '/api/v1/chat/message',
  enableAttachments: true,
  enableMentions: true,
};

/**
 * Dashboard/Analytics Page Context
 */
export const DASHBOARD_CONTEXT: PageContext = {
  contextType: 'dashboard',
  title: 'Analytics Assistant',
  suggestions: [
    'Show budget summary',
    'Department variance analysis',
    'Spending trends this quarter',
    'Top projects by cost',
  ],
  actions: ['Generate report', 'Export data', 'Create visualization'],
  agent: 'analytics-agent',
  apiUrl: '/api/v1/chat/message',
  enableMentions: true,
};

/**
 * Knowledge Base/Documents Page Context
 */
export const KNOWLEDGE_BASE_CONTEXT: PageContext = {
  contextType: 'knowledge-base',
  title: 'Knowledge Assistant',
  suggestions: [
    'Search policies and procedures',
    'Find approval workflows',
    'Explain CapEx process',
    'Show compliance documents',
  ],
  actions: ['Ask with document', 'Upload new document', 'Search similar content'],
  agent: 'knowledge-agent',
  apiUrl: '/api/v1/chat/message',
  enableAttachments: true,
  enableMentions: true,
};

/**
 * Approvals Queue Page Context
 */
export const APPROVALS_CONTEXT: PageContext = {
  contextType: 'approvals',
  title: 'Approval Assistant',
  suggestions: [
    'Show pending approvals for me',
    'Explain approval routing logic',
    'Check escalation policies',
    'View approval history',
  ],
  actions: ['Auto-approve eligible', 'Bulk actions', 'Route to reviewer'],
  agent: 'approval-agent',
  apiUrl: '/api/v1/chat/message',
  enableMentions: true,
};

/**
 * Settings/Configuration Page Context
 */
export const SETTINGS_CONTEXT: PageContext = {
  contextType: 'settings',
  title: 'Configuration Help',
  suggestions: [
    'How to configure notifications?',
    'Best practices for security',
    'Troubleshoot integration issues',
    'Reset user preferences',
  ],
  actions: ['Guided setup', 'Restore defaults', 'Test configuration'],
  agent: 'general-agent',
  apiUrl: '/api/v1/chat/message',
};

/**
 * Project Management (AOP) Page Context
 */
export const AOP_PROJECTS_CONTEXT: PageContext = {
  contextType: 'aop-projects',
  title: 'Project Assistant',
  suggestions: [
    'Project status summary',
    'Budget vs actuals comparison',
    'Milestone tracking overview',
    'Risk assessment report',
  ],
  actions: ['Create project report', 'Update timeline', 'Forecast completion'],
  agent: 'project-agent',
  apiUrl: '/api/v1/chat/message',
  enableAttachments: true,
  enableMentions: true,
};

/**
 * General/Default Context (fallback)
 */
export const GENERAL_CONTEXT: PageContext = {
  contextType: 'general',
  title: 'AI Assistant',
  suggestions: [
    'Help me understand this page',
    'Show me what I can do',
    'Explain this feature',
    'Find related information',
  ],
  actions: ['Get started', 'Learn more'],
  agent: 'general-agent',
  apiUrl: '/api/v1/chat/message',
};

/**
 * Context lookup by page path
 * 
 * Maps URL paths to their corresponding page contexts
 */
export const PAGE_CONTEXT_MAP: Record<string, PageContext> = {
  '/capex/proposals': CAPEX_PROPOSALS_CONTEXT,
  '/proposals': CAPEX_PROPOSALS_CONTEXT,
  '/dashboard': DASHBOARD_CONTEXT,
  '/analytics': DASHBOARD_CONTEXT,
  '/knowledge': KNOWLEDGE_BASE_CONTEXT,
  '/documents': KNOWLEDGE_BASE_CONTEXT,
  '/knowledge-assistant': KNOWLEDGE_BASE_CONTEXT,
  '/approvals': APPROVALS_CONTEXT,
  '/approvals/queue': APPROVALS_CONTEXT,
  '/settings': SETTINGS_CONTEXT,
  '/config': SETTINGS_CONTEXT,
  '/aop': AOP_PROJECTS_CONTEXT,
  '/projects': AOP_PROJECTS_CONTEXT,
  '/aop/projects': AOP_PROJECTS_CONTEXT,
};

/**
 * Helper function to get context for current page
 * 
 * @param pathname - Current window.location.pathname
 * @returns PageContext for the current page
 */
export function getContextForPage(pathname: string): PageContext {
  // Try exact match first
  if (PAGE_CONTEXT_MAP[pathname]) {
    return PAGE_CONTEXT_MAP[pathname];
  }

  // Try partial match (for routes like /proposals/123)
  for (const [path, context] of Object.entries(PAGE_CONTEXT_MAP)) {
    if (pathname.startsWith(path)) {
      return context;
    }
  }

  // Fallback to general context
  return GENERAL_CONTEXT;
}

/**
 * All available contexts for easy reference
 */
export const ALL_CONTEXTS = [
  CAPEX_PROPOSALS_CONTEXT,
  DASHBOARD_CONTEXT,
  KNOWLEDGE_BASE_CONTEXT,
  APPROVALS_CONTEXT,
  SETTINGS_CONTEXT,
  AOP_PROJECTS_CONTEXT,
  GENERAL_CONTEXT,
];

