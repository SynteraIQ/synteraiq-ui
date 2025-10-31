/**
 * Centralized Quick Actions Configuration for IQ Chat Interfaces
 *
 * This configuration provides consistent, rich quick actions across all IQ panels.
 * Quick actions help users discover capabilities and perform common tasks quickly.
 */

import { SOWProjectSelector } from "../features/proposals/ui/SOWProjectSelector/SOWProjectSelector";
import { type PermissionRequirement, PERMISSIONS } from '@synteraiq/compliance-iq';

export interface QuickAction {
  id: string;
  label: string;
  icon?: string;
  // Navigation actions
  href?: string;
  viewHref?: string;
  // Chat prompt actions
  userPrompt?: string;
  when?: () => boolean;
  // Custom click handler
  onClick?: () => void;
  // Conditional display
  condition?: () => boolean;
  // Category for grouping
  category?: 'common' | 'analysis' | 'create' | 'view' | 'workflow' | 'reports';
  // Description for tooltip
  description?: string;
  // Local triggers for chat actions
  localTriggers?: {
    includes?: string;
    validateCondition?: (input: string) => boolean;
  }[];
  // Component to attach to the panel
  componentToAttach?: React.ComponentType;
  // Mock response for chat actions
  mockResponse?: string;
  // Permission requirements for this action
  requiredPermissions?: PermissionRequirement;
}

// Common quick actions that can be reused across multiple IQs
export const commonQuickActions: Record<string, QuickAction> = {
  createProposal: {
    id: 'create-proposal',
    label: '➕ Create New Proposal',
    icon: '📝',
    href: '/finance/capex/proposals?view=create-proposal',
    category: 'create' as const,
    description: 'Start a new CapEx proposal',
    requiredPermissions: PERMISSIONS.CAPEX_PROPOSAL.CREATE,
  },
  // Add custom SOW action with localTriggers
  createSOW: {
    id: 'create-sow-with-selector',
    label: '📄 Create SOW',
    localTriggers: [
      { includes: 'create' },
      { includes: 'sow' },
      { includes: 'statement of work' },
      {
        validateCondition: (input: string) => {
          const lowerInput = input.toLowerCase();
          return (lowerInput.includes('create') || lowerInput.includes('generate') || lowerInput.includes('make')) &&
            (lowerInput.includes('sow') || lowerInput.includes('statement of work'));
        }
      }
    ],
    componentToAttach: SOWProjectSelector,
    mockResponse: "I'll help you create a Statement of Work. First, please select the project:",
    requiredPermissions: PERMISSIONS.CAPEX_PROPOSAL.CREATE,
  },
  viewProposals: {
    id: 'view-proposals',
    label: '📋 View Proposals',
    icon: '📄',
    href: '/finance/capex/proposals',
    category: 'view' as const,
    description: 'Browse all proposals',
    requiredPermissions: PERMISSIONS.CAPEX_PROPOSAL.READ,
  },
  viewApprovals: {
    id: 'view-approvals',
    label: '✅ View My Approvals',
    icon: '☑️',
    href: '/finance/capex/approvals?view=list-approvals',
    category: 'view' as const,
    description: 'See pending approval requests',
    requiredPermissions: PERMISSIONS.CAPEX_APPROVAL.READ,
  },
  viewProjects: {
    id: 'view-projects',
    label: '📁 View All Projects',
    icon: '🗂️',
    href: '/finance/capex/projects',
    category: 'view' as const,
    description: 'Browse capital projects',
    requiredPermissions: PERMISSIONS.CAPEX_PROJECT.READ,
  }
};

// Project IQ specific quick actions
export const projectQuickActions: QuickAction[] = [
  {
    id: 'project-status',
    label: '📊 Show Project Status',
    icon: '📈',
    userPrompt: 'Show project status summary',
    category: 'analysis',
    description: 'Get an overview of project health'
  },
  commonQuickActions.viewProposals,
  commonQuickActions.createProposal,
  commonQuickActions.viewApprovals
];

// Proposal IQ specific quick actions
export const proposalQuickActions: QuickAction[] = [
  {
    id: 'create-proposal',
    label: 'Create New Proposal',
    viewHref: 'create-proposal',
    category: 'create',
    description: 'Start a new CapEx proposal'
  },
  {
    id: 'create-sow',
    label: '📄 Create SOW',
    icon: '📝',
    userPrompt: 'Create a new Statement of Work',
    category: 'create',
    description: 'Create a Statement of Work document'
  },
  {
    id: 'pending-proposals',
    label: 'Show Pending',
    userPrompt: 'Show pending proposals',
    category: 'view',
    description: 'View proposals awaiting approval'
  },
  {
    id: 'approval-status',
    label: '🔄 Approval Status',
    icon: '📊',
    userPrompt: 'Show proposal approval status',
    category: 'workflow',
    description: 'View current approval progress'
  },
  commonQuickActions.viewApprovals
];

// Approval IQ specific quick actions
export const approvalQuickActions: QuickAction[] = [
  {
    id: 'sla-overdue',
    label: '⏰ SLA Overdue',
    icon: '🔴',
    userPrompt: 'Show SLA overdue approvals',
    category: 'view',
    description: 'Approvals exceeding SLA timelines'
  },
  {
    id: 'on-hold',
    label: '⏸️ On Hold Items',
    icon: '🟡',
    userPrompt: 'Show on hold approvals',
    category: 'view',
    description: 'Items on hold that can be released'
  },
  {
    id: 'approval-summary',
    label: '📊 Approval Summary',
    icon: '📈',
    userPrompt: 'Show my approval summary',
    category: 'analysis',
    description: 'Overview of pending workload'
  },
  {
    id: 'notes-for-approval',
    label: '📝 Notes for Approval',
    icon: '💭',
    userPrompt: 'Show notes for approval',
    category: 'view',
    description: 'View approval notes and comments'
  },
  {
    id: 'proposal-details',
    label: '📋 Proposal Details',
    icon: '🔍',
    userPrompt: 'Show proposal details',
    category: 'view',
    description: 'View full proposal information'
  },
  commonQuickActions.viewProposals
];

// AOP IQ specific quick actions
export const aopQuickActions: QuickAction[] = [
  {
    id: 'upload-aop-data',
    label: '📤 Upload AOP Data',
    icon: '📊',
    category: 'create',
    description: 'Import Annual Operating Plan data',
    requiredPermissions: PERMISSIONS.CAPEX_PROJECT.UPLOAD,
  },
  {
    id: 'upload-insights',
    label: '📊 Upload Insights',
    icon: '💡',
    userPrompt: 'Show upload insights and summary',
    category: 'analysis',
    description: 'View upload summary and metrics'
  },
  {
    id: 'budget-analysis',
    label: '📈 Budget Analysis',
    icon: '📊',
    userPrompt: 'Show budget analysis and variance',
    category: 'analysis',
    description: 'Analyze budgets and variances'
  },
  {
    id: 'compare-fiscal-years',
    label: '🔄 Compare Fiscal Years',
    icon: '📊',
    userPrompt: 'Compare budgets across fiscal years',
    category: 'analysis',
    description: 'Compare budget allocations year-over-year'
  },
  {
    id: 'view-upload-history',
    label: '📋 Upload History',
    icon: '📄',
    userPrompt: 'Show AOP upload history',
    category: 'view',
    description: 'View all AOP upload records'
  },
];

// Workflow IQ specific quick actions
export const workflowQuickActions: QuickAction[] = [
  {
    id: 'create-workflow',
    label: '✨ Create Workflow',
    icon: '🔧',
    userPrompt: 'Help me create a new workflow',
    category: 'create',
    description: 'Design a new approval workflow',
    requiredPermissions: PERMISSIONS.WORKFLOW.CREATE,
  },
  {
    id: 'view-workflow-runs',
    label: '▶️ View Runs',
    icon: '📊',
    userPrompt: 'Show workflow execution history',
    category: 'view',
    description: 'View workflow run history and status',
    requiredPermissions: PERMISSIONS.WORKFLOW.READ,
  },
  {
    id: 'workflow-templates',
    label: '📋 Workflow Templates',
    icon: '📝',
    userPrompt: 'Show workflow templates and best practices',
    category: 'view',
    description: 'Browse workflow templates',
    requiredPermissions: PERMISSIONS.WORKFLOW.READ,
  },
  {
    id: 'workflow-optimization',
    label: '⚡ Optimize Workflows',
    icon: '🚀',
    userPrompt: 'Analyze workflows for optimization opportunities',
    category: 'analysis',
    description: 'Get workflow optimization suggestions',
    requiredPermissions: PERMISSIONS.WORKFLOW.READ,
  },
];

// Main IQ Hub quick actions
export const iqHubQuickActions: QuickAction[] = [
  commonQuickActions.createProposal,
  commonQuickActions.viewApprovals,
  commonQuickActions.viewProjects
];



// Helper function to get quick actions for a specific IQ
export function getQuickActionsForIQ(
  iqType: 'project' | 'proposal' | 'approval' | 'aop' | 'hub' | 'workflow',
  customActions?: QuickAction[]
): QuickAction[] {
  const baseActions = {
    project: projectQuickActions,
    proposal: proposalQuickActions,
    approval: approvalQuickActions,
    aop: aopQuickActions,
    hub: iqHubQuickActions,
    workflow: workflowQuickActions
  };

  const actions = baseActions[iqType] || [];

  // Merge with custom actions if provided
  if (customActions) {
    return [...actions, ...customActions];
  }

  return actions;
}

// Helper to group actions by category
export function groupQuickActionsByCategory(actions: QuickAction[]) {
  const groups: Record<string, QuickAction[]> = {
    common: [],
    analysis: [],
    create: [],
    view: [],
    workflow: [],
    reports: []
  };

  actions.forEach(action => {
    const category = action.category || 'common';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(action);
  });

  // Remove empty groups
  Object.keys(groups).forEach(key => {
    if (groups[key].length === 0) {
      delete groups[key];
    }
  });

  return groups;
}