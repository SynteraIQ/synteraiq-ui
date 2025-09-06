/**
 * Centralized Quick Actions Configuration for IQ Chat Interfaces
 * 
 * This configuration provides consistent, rich quick actions across all IQ panels.
 * Quick actions help users discover capabilities and perform common tasks quickly.
 */

export interface QuickAction {
  id: string;
  label: string;
  icon?: string;
  // Navigation actions
  href?: string;
  viewHref?: string;
  // Chat prompt actions
  userPrompt?: string;
  // Custom click handler
  onClick?: () => void;
  // Permission requirements
  permission?: {
    module: string;
    action: string;
  };
  // Conditional display
  condition?: () => boolean;
  // Category for grouping
  category?: 'common' | 'analysis' | 'create' | 'view' | 'workflow' | 'reports';
  // Description for tooltip
  description?: string;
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
    permission: {
      module: 'proposal_management',
      action: 'create'
    }
  },
  viewProposals: {
    id: 'view-proposals',
    label: '📋 View Proposals',
    icon: '📄',
    href: '/finance/capex/proposals',
    category: 'view' as const,
    description: 'Browse all proposals'
  },
  viewApprovals: {
    id: 'view-approvals',
    label: '✅ View My Approvals',
    icon: '☑️',
    href: '/finance/capex/approvals?view=list-approvals',
    category: 'view' as const,
    description: 'See pending approval requests'
  },
  viewProjects: {
    id: 'view-projects',
    label: '📁 View All Projects',
    icon: '🗂️',
    href: '/finance/capex/projects',
    category: 'view' as const,
    description: 'Browse capital projects'
  },
  uploadAop: {
    id: 'upload-aop',
    label: '📤 Upload AOP Data',
    icon: '📊',
    category: 'create' as const,
    description: 'Import Annual Operating Plan data',
    permission: {
      module: 'aop_management',
      action: 'create'
    }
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
    id: 'download-proposal',
    label: '📥 Download Proposal',
    icon: '📋',
    userPrompt: 'Download proposal details',
    category: 'view',
    description: 'Download proposal in PDF/Word format'
  },
  {
    id: 'download-attachments',
    label: '📎 Download Proposal Attachments',
    icon: '🗂️',
    category: 'view',
    description: 'Search and download proposal attachments as ZIP',
    onClick: async () => {
      try {
        const { interactiveProposalDownload } = await import('@/src/utils/proposal-download-utils');
        const result = await interactiveProposalDownload();
        if (result.success) {
          console.log('Download initiated:', result.message);
        }
      } catch (error) {
        console.error('Error loading download utility:', error);
        alert('Error loading download functionality. Please try again.');
      }
    }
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
  {
    id: 'download-proposal-docs',
    label: '📎 Download Proposal Attachments',
    icon: '📥',
    category: 'view',
    description: 'Search and download proposal attachments',
    onClick: async () => {
      try {
        const { interactiveProposalDownload } = await import('@/src/utils/proposal-download-utils');
        const result = await interactiveProposalDownload();
        if (result.success) {
          console.log('Download initiated:', result.message);
        }
      } catch (error) {
        console.error('Error loading download utility:', error);
        alert('Error loading download functionality. Please try again.');
      }
    }
  },
  commonQuickActions.viewProposals
];

// AOP IQ specific quick actions
export const aopQuickActions: QuickAction[] = [
  {
    id: 'view-projects',
    label: '📁 View Projects',
    icon: '🗂️',
    href: '/finance/capex/projects',
    category: 'view',
    description: 'View all imported projects'
  },
  {
    id: 'upload-insights',
    label: '📊 Upload Insights',
    icon: '💡',
    userPrompt: 'Show upload insights',
    category: 'analysis',
    description: 'View upload summary and metrics'
  },
];

// Main IQ Hub quick actions
export const iqHubQuickActions: QuickAction[] = [
  commonQuickActions.createProposal,
  commonQuickActions.viewApprovals,
  commonQuickActions.viewProjects
];

// Helper function to filter actions based on permissions
export function filterQuickActionsByPermission(
  actions: QuickAction[],
  userPermissions?: any
): QuickAction[] {
  if (!userPermissions) return actions;
  
  return actions.filter(action => {
    if (!action.permission) return true;
    
    // Check if user has required permission
    // This is a placeholder - implement based on your permission system
    return true;
  });
}

// Helper function to get quick actions for a specific IQ
export function getQuickActionsForIQ(
  iqType: 'project' | 'proposal' | 'approval' | 'aop' | 'hub',
  customActions?: QuickAction[]
): QuickAction[] {
  const baseActions = {
    project: projectQuickActions,
    proposal: proposalQuickActions,
    approval: approvalQuickActions,
    aop: aopQuickActions,
    hub: iqHubQuickActions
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