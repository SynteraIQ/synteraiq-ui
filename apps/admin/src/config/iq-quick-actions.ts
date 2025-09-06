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
  {
    id: 'budget-analysis',
    label: '💰 Analyze Budget',
    icon: '💵',
    userPrompt: 'Analyze budget allocation by department',
    category: 'analysis',
    description: 'Deep dive into budget utilization'
  },
  commonQuickActions.viewProposals,
  commonQuickActions.viewApprovals,
  {
    id: 'dept-comparison',
    label: '🏢 Compare Departments',
    icon: '📊',
    userPrompt: 'Compare department performance',
    category: 'analysis',
    description: 'Department-wise analysis'
  },
  commonQuickActions.createProposal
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
    label: '📄 Download Proposal',
    icon: '📋',
    userPrompt: 'Download proposal details',
    category: 'view',
    description: 'Download proposal details in PDF/Word format'
  },
  {
    id: 'download-attachments',
    label: '📎 Get Attachments',
    icon: '🗂️',
    userPrompt: 'Download proposal attachments',
    category: 'view',
    description: 'Download all proposal attachments as ZIP'
  },
  {
    id: 'approval-status',
    label: '🔄 Approval Status',
    icon: '📊',
    userPrompt: 'Show proposal approval status',
    category: 'workflow',
    description: 'View current approval progress'
  },
  {
    id: 'pending-proposals',
    label: 'Show Pending',
    userPrompt: 'Show pending proposals',
    category: 'view',
    description: 'View proposals awaiting approval'
  },
  {
    id: 'approval-workflow',
    label: 'Explain Workflow',
    userPrompt: 'Explain approval workflow',
    category: 'workflow',
    description: 'Understand approval process'
  },
  {
    id: 'proposal-tips',
    label: 'Best Practices',
    userPrompt: 'Show proposal best practices',
    category: 'workflow',
    description: 'Learn how to write better proposals'
  }
];

// Approval IQ specific quick actions
export const approvalQuickActions: QuickAction[] = [
  {
    id: 'my-pending',
    label: '👤 My Pending Approvals',
    icon: '⏳',
    userPrompt: 'Show my pending approvals',
    category: 'view',
    description: 'Items requiring your approval'
  },
  {
    id: 'urgent-approvals',
    label: '🚨 Urgent Approvals',
    icon: '⚡',
    userPrompt: 'Show urgent approvals',
    category: 'view',
    description: 'Critical items needing attention'
  },
  {
    id: 'approval-history',
    label: '📜 My Approval History',
    icon: '📋',
    userPrompt: 'Show my approval history',
    category: 'view',
    description: 'Your past approval actions'
  },
  {
    id: 'delegate-approvals',
    label: '👥 Delegation Options',
    icon: '🔄',
    userPrompt: 'Show delegation options',
    category: 'workflow',
    description: 'Manage approval delegation'
  },
  {
    id: 'approval-insights',
    label: '📊 Approval Analytics',
    icon: '📈',
    userPrompt: 'Show approval analytics',
    category: 'analysis',
    description: 'Approval process metrics'
  },
  {
    id: 'bulk-approve',
    label: '✅ Bulk Actions Guide',
    icon: '📦',
    userPrompt: 'How to bulk approve',
    category: 'workflow',
    description: 'Process multiple approvals'
  },
  commonQuickActions.createProposal,
  {
    id: 'escalation-rules',
    label: '⬆️ Escalation Rules',
    icon: '📢',
    userPrompt: 'Show escalation rules',
    category: 'workflow',
    description: 'Understand escalation process'
  }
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
  {
    id: 'whats-new',
    label: '✨ What\'s New',
    icon: '🆕',
    userPrompt: 'Show latest updates',
    category: 'view',
    description: 'Latest activities'
  },
  {
    id: 'my-dashboard',
    label: '📊 My Dashboard',
    icon: '🎯',
    userPrompt: 'Show my dashboard',
    category: 'view',
    description: 'Your personal overview'
  },
  {
    id: 'help-guide',
    label: '❓ How to Use',
    icon: '📚',
    userPrompt: 'Show help guide',
    category: 'workflow',
    description: 'Get help and guidance'
  },
  commonQuickActions.createProposal,
  commonQuickActions.viewApprovals,
  commonQuickActions.viewProjects,
  {
    id: 'search-everything',
    label: '🔍 Search All',
    icon: '🔎',
    userPrompt: 'Search across all modules',
    category: 'view',
    description: 'Global search'
  },
  {
    id: 'weekly-summary',
    label: '📈 Weekly Summary',
    icon: '📊',
    userPrompt: 'Generate weekly summary',
    category: 'reports',
    description: 'Weekly activity report'
  }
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