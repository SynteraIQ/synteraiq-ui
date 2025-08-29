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
    userPrompt: 'Show me the current status of all active projects with their budget utilization',
    category: 'analysis',
    description: 'Get an overview of project health'
  },
  {
    id: 'budget-analysis',
    label: '💰 Analyze Budget',
    icon: '💵',
    userPrompt: 'Analyze the budget allocation and spending across all projects. Show over/under budget projects',
    category: 'analysis',
    description: 'Deep dive into budget utilization'
  },
  {
    id: 'delayed-projects',
    label: '⚠️ Find Delayed Projects',
    icon: '🚨',
    userPrompt: 'Show me all delayed or at-risk projects with their current status and reasons for delay',
    category: 'analysis',
    description: 'Identify projects needing attention'
  },
  {
    id: 'project-timeline',
    label: '📅 Project Timeline',
    icon: '🗓️',
    userPrompt: 'Show the timeline of all projects with their key milestones and deadlines',
    category: 'view',
    description: 'View project schedules'
  },
  {
    id: 'dept-comparison',
    label: '🏢 Compare Departments',
    icon: '📊',
    userPrompt: 'Compare project performance across different departments. Show metrics like completion rate, budget adherence, and ROI',
    category: 'analysis',
    description: 'Department-wise analysis'
  },
  commonQuickActions.createProposal,
  {
    id: 'export-report',
    label: '📄 Generate Report',
    icon: '📑',
    userPrompt: 'Generate a comprehensive project status report with all key metrics and insights',
    category: 'reports',
    description: 'Create detailed project report'
  }
];

// Proposal IQ specific quick actions
export const proposalQuickActions: QuickAction[] = [
  {
    id: 'create-proposal',
    label: '➕ Create New Proposal',
    icon: '📝',
    viewHref: 'create-proposal',
    category: 'create',
    description: 'Start a new CapEx proposal'
  },
  {
    id: 'pending-proposals',
    label: '⏳ Show Pending Proposals',
    icon: '⌛',
    userPrompt: 'Show all pending proposals with their current stage and expected approval timeline',
    category: 'view',
    description: 'View proposals awaiting approval'
  },
  {
    id: 'proposal-templates',
    label: '📋 Suggest Templates',
    icon: '🗂️',
    userPrompt: 'Show me available proposal templates and help me choose the right one for my needs',
    category: 'create',
    description: 'Browse proposal templates'
  },
  {
    id: 'approval-workflow',
    label: '🔄 Explain Workflow',
    icon: '📈',
    userPrompt: 'Explain the approval workflow process and show the typical stages a proposal goes through',
    category: 'workflow',
    description: 'Understand approval process'
  },
  {
    id: 'proposal-tips',
    label: '💡 Proposal Best Practices',
    icon: '✨',
    userPrompt: 'Give me tips and best practices for creating a compelling CapEx proposal that gets approved quickly',
    category: 'workflow',
    description: 'Learn how to write better proposals'
  },
  {
    id: 'rejected-analysis',
    label: '❌ Analyze Rejections',
    icon: '📊',
    userPrompt: 'Analyze recently rejected proposals and identify common reasons for rejection',
    category: 'analysis',
    description: 'Learn from rejected proposals'
  },
  {
    id: 'proposal-metrics',
    label: '📈 Proposal Metrics',
    icon: '📊',
    userPrompt: 'Show proposal metrics including approval rates, average processing time, and bottlenecks',
    category: 'analysis',
    description: 'View proposal statistics'
  },
  commonQuickActions.viewApprovals
];

// Approval IQ specific quick actions
export const approvalQuickActions: QuickAction[] = [
  {
    id: 'my-pending',
    label: '👤 My Pending Approvals',
    icon: '⏳',
    userPrompt: 'Show all approvals pending my action, sorted by priority and age',
    category: 'view',
    description: 'Items requiring your approval'
  },
  {
    id: 'urgent-approvals',
    label: '🚨 Urgent Approvals',
    icon: '⚡',
    userPrompt: 'Show high-priority or overdue approvals that need immediate attention',
    category: 'view',
    description: 'Critical items needing attention'
  },
  {
    id: 'approval-history',
    label: '📜 My Approval History',
    icon: '📋',
    userPrompt: 'Show my recent approval decisions with details on what was approved or rejected',
    category: 'view',
    description: 'Your past approval actions'
  },
  {
    id: 'delegate-approvals',
    label: '👥 Delegation Options',
    icon: '🔄',
    userPrompt: 'Show me how to delegate approvals and who can approve on my behalf',
    category: 'workflow',
    description: 'Manage approval delegation'
  },
  {
    id: 'approval-insights',
    label: '📊 Approval Analytics',
    icon: '📈',
    userPrompt: 'Show analytics on approval patterns, average processing times, and bottlenecks in the approval process',
    category: 'analysis',
    description: 'Approval process metrics'
  },
  {
    id: 'bulk-approve',
    label: '✅ Bulk Actions Guide',
    icon: '📦',
    userPrompt: 'Guide me on how to perform bulk approvals for similar requests',
    category: 'workflow',
    description: 'Process multiple approvals'
  },
  commonQuickActions.createProposal,
  {
    id: 'escalation-rules',
    label: '⬆️ Escalation Rules',
    icon: '📢',
    userPrompt: 'Explain the escalation rules and when approvals are automatically escalated',
    category: 'workflow',
    description: 'Understand escalation process'
  }
];

// AOP IQ specific quick actions
export const aopQuickActions: QuickAction[] = [
  {
    id: 'budget-overview',
    label: '💰 Budget Overview',
    icon: '📊',
    userPrompt: 'Show the complete AOP budget overview with allocations by department and category',
    category: 'view',
    description: 'View budget distribution'
  },
  {
    id: 'variance-analysis',
    label: '📉 Variance Analysis',
    icon: '📈',
    userPrompt: 'Analyze budget vs actual variance for the current period and highlight significant deviations',
    category: 'analysis',
    description: 'Compare planned vs actual'
  },
  {
    id: 'forecast-accuracy',
    label: '🎯 Forecast Accuracy',
    icon: '📊',
    userPrompt: 'Evaluate the accuracy of our budget forecasts and identify areas for improvement',
    category: 'analysis',
    description: 'Assess forecasting performance'
  },
  {
    id: 'dept-allocations',
    label: '🏢 Department Allocations',
    icon: '🏛️',
    userPrompt: 'Show detailed budget allocations for each department with utilization rates',
    category: 'view',
    description: 'Department-wise budgets'
  },
  {
    id: 'reallocation-suggestions',
    label: '🔄 Suggest Reallocations',
    icon: '💡',
    userPrompt: 'Suggest budget reallocations based on current utilization and project priorities',
    category: 'analysis',
    description: 'Optimize budget distribution'
  },
  {
    id: 'quarterly-review',
    label: '📅 Quarterly Review',
    icon: '📆',
    userPrompt: 'Generate a quarterly AOP review with key metrics, achievements, and areas of concern',
    category: 'reports',
    description: 'Quarterly performance report'
  },
  {
    id: 'upload-aop-data',
    label: '📤 Upload AOP File',
    icon: '📁',
    category: 'create',
    description: 'Import AOP data from Excel'
  },
  {
    id: 'export-aop',
    label: '📥 Export AOP Data',
    icon: '💾',
    userPrompt: 'Export the current AOP data in Excel format with all details and calculations',
    category: 'reports',
    description: 'Download AOP data'
  },
  {
    id: 'budget-alerts',
    label: '🔔 Budget Alerts',
    icon: '⚠️',
    userPrompt: 'Show all budget alerts and warnings for overruns or unusual spending patterns',
    category: 'view',
    description: 'View budget warnings'
  }
];

// Main IQ Hub quick actions
export const iqHubQuickActions: QuickAction[] = [
  {
    id: 'whats-new',
    label: '✨ What\'s New',
    icon: '🆕',
    userPrompt: 'Show me the latest updates, new proposals, and recent approvals across all systems',
    category: 'view',
    description: 'Latest activities'
  },
  {
    id: 'my-dashboard',
    label: '📊 My Dashboard',
    icon: '🎯',
    userPrompt: 'Show my personalized dashboard with pending actions, recent activities, and key metrics',
    category: 'view',
    description: 'Your personal overview'
  },
  {
    id: 'help-guide',
    label: '❓ How to Use',
    icon: '📚',
    userPrompt: 'Guide me through the available features and how to use the IQ system effectively',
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
    userPrompt: 'Help me search across all proposals, projects, and approvals',
    category: 'view',
    description: 'Global search'
  },
  {
    id: 'weekly-summary',
    label: '📈 Weekly Summary',
    icon: '📊',
    userPrompt: 'Generate a weekly summary of all CapEx activities, approvals, and key metrics',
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