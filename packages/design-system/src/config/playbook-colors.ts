/**
 * Playbook Color Configuration
 * 
 * Defines consistent color schemes for different playbooks across the platform.
 * Used for cards, icons, badges, and other UI elements.
 */

export interface PlaybookColorScheme {
  border: string;        // Border color class
  iconBg: string;        // Icon background color class
  iconColor: string;     // Icon foreground color class
  hex: string;           // Hex color for programmatic use
  name: string;          // Human-readable color name
}

/**
 * Playbook color mappings
 * 
 * Each playbook has a distinct color for visual identification:
 * - CapEx: Green (emerald) - represents finance, money, growth
 * - Field: Orange (amber) - represents engineering, construction, action
 * - Knowledge: Blue - represents wisdom, information, trust
 */
export const PLAYBOOK_COLORS: Record<string, PlaybookColorScheme> = {
  capex: {
    border: 'border-l-emerald-500',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    hex: '#10b981',
    name: 'Emerald'
  },
  field: {
    border: 'border-l-amber-500',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    hex: '#f59e0b',
    name: 'Amber'
  },
  knowledge: {
    border: 'border-l-blue-500',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    hex: '#3b82f6',
    name: 'Blue'
  },
} as const;

/**
 * Default colors for unknown playbooks
 */
export const DEFAULT_PLAYBOOK_COLORS: PlaybookColorScheme = {
  border: 'border-l-slate-500',
  iconBg: 'bg-slate-50',
  iconColor: 'text-slate-600',
  hex: '#64748b',
  name: 'Slate'
};

/**
 * Get color scheme for a playbook by slug
 * 
 * @param slug - Playbook slug (e.g., 'capex', 'field', 'knowledge')
 * @returns Color scheme object with Tailwind classes
 */
export function getPlaybookColors(slug: string): PlaybookColorScheme {
  return PLAYBOOK_COLORS[slug.toLowerCase()] || DEFAULT_PLAYBOOK_COLORS;
}

/**
 * Domain colors (business domain level)
 * These represent major business functions and align with playbook colors
 */
export const DOMAIN_COLORS: Record<string, PlaybookColorScheme> = {
  'finance': {
    border: 'border-l-emerald-500',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    hex: '#10b981',
    name: 'Emerald'
  },
  'engineering': {
    border: 'border-l-amber-500',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    hex: '#f59e0b',
    name: 'Amber'
  },
  'knowledge': {
    border: 'border-l-blue-500',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    hex: '#3b82f6',
    name: 'Blue'
  },
  'operations': {
    border: 'border-l-indigo-500',
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    hex: '#6366f1',
    name: 'Indigo'
  },
  'compliance': {
    border: 'border-l-violet-500',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    hex: '#8b5cf6',
    name: 'Violet'
  },
} as const;

/**
 * Get color scheme for a domain
 */
export function getDomainColors(domain: string): PlaybookColorScheme {
  return DOMAIN_COLORS[domain.toLowerCase()] || DEFAULT_PLAYBOOK_COLORS;
}

/**
 * Account module colors (for account management pages)
 */
export const ACCOUNT_MODULE_COLORS: Record<string, PlaybookColorScheme> = {
  'overview': {
    border: 'border-l-violet-500',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    hex: '#8b5cf6',
    name: 'Violet'
  },
  'manage-assistants': {
    border: 'border-l-cyan-500',
    iconBg: 'bg-cyan-50',
    iconColor: 'text-cyan-600',
    hex: '#06b6d4',
    name: 'Cyan'
  },
  'people': {
    border: 'border-l-indigo-500',
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    hex: '#6366f1',
    name: 'Indigo'
  },
  'workspaces': {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    hex: '#a855f7',
    name: 'Purple'
  },
  'business-units': {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    hex: '#a855f7',
    name: 'Purple'
  },
  'organization-units': {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    hex: '#a855f7',
    name: 'Purple'
  },
  'departments': {
    border: 'border-l-emerald-500',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    hex: '#10b981',
    name: 'Emerald'
  },
  'playbooks': {
    border: 'border-l-blue-500',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    hex: '#3b82f6',
    name: 'Blue'
  },
  'workflows': {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    hex: '#a855f7',
    name: 'Purple'
  },
  'workflow-runs': {
    border: 'border-l-violet-500',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    hex: '#8b5cf6',
    name: 'Violet'
  },
  'agents': {
    border: 'border-l-pink-500',
    iconBg: 'bg-pink-50',
    iconColor: 'text-pink-600',
    hex: '#ec4899',
    name: 'Pink'
  },
  'models': {
    border: 'border-l-rose-500',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    hex: '#f43f5e',
    name: 'Rose'
  },
  'prompts': {
    border: 'border-l-fuchsia-500',
    iconBg: 'bg-fuchsia-50',
    iconColor: 'text-fuchsia-600',
    hex: '#d946ef',
    name: 'Fuchsia'
  },
  'integrations': {
    border: 'border-l-orange-500',
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-600',
    hex: '#f97316',
    name: 'Orange'
  },
  'users': {
    border: 'border-l-indigo-500',
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    hex: '#6366f1',
    name: 'Indigo'
  },
  'platform-roles': {
    border: 'border-l-blue-500',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    hex: '#3b82f6',
    name: 'Blue'
  },
  'business-roles': {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    hex: '#a855f7',
    name: 'Purple'
  },
  'roles': {
    border: 'border-l-cyan-500',
    iconBg: 'bg-cyan-50',
    iconColor: 'text-cyan-600',
    hex: '#06b6d4',
    name: 'Cyan'
  },
  'role-mappings': {
    border: 'border-l-green-500',
    iconBg: 'bg-green-50',
    iconColor: 'text-green-600',
    hex: '#22c55e',
    name: 'Green'
  },
  'settings': {
    border: 'border-l-violet-500',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    hex: '#8b5cf6',
    name: 'Violet'
  },
  'audit': {
    border: 'border-l-gray-500',
    iconBg: 'bg-gray-50',
    iconColor: 'text-gray-600',
    hex: '#6b7280',
    name: 'Gray'
  },
  'bu-overview': {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    hex: '#a855f7',
    name: 'Purple'
  },
  'bu-departments': {
    border: 'border-l-emerald-500',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    hex: '#10b981',
    name: 'Emerald'
  }
} as const;

/**
 * Get color scheme for an account module
 */
export function getAccountModuleColors(moduleId: string): PlaybookColorScheme {
  return ACCOUNT_MODULE_COLORS[moduleId] || DEFAULT_PLAYBOOK_COLORS;
}

/**
 * Type helper for playbook slugs
 */
export type PlaybookSlug = keyof typeof PLAYBOOK_COLORS;

/**
 * Type helper for domain names
 */
export type DomainName = keyof typeof DOMAIN_COLORS;

/**
 * Type helper for account module IDs
 */
export type AccountModuleId = keyof typeof ACCOUNT_MODULE_COLORS;

/**
 * Module info interface - combines icon, color, and name
 */
export interface ModuleInfo {
  icon: string;           // Icon name (e.g., 'briefcase', 'home')
  iconColor: string;      // Icon color class (e.g., 'text-purple-600')
  iconBg: string;         // Background color class (e.g., 'bg-purple-50')
  border: string;         // Border color class (e.g., 'border-l-purple-500')
  hex: string;            // Hex color for programmatic use
  colorName: string;      // Human-readable color name (e.g., 'Purple')
  label: string;          // Display label (e.g., 'Business Units')
}

/**
 * Account module metadata - combines icon names with display labels
 */
const ACCOUNT_MODULE_METADATA: Record<string, { icon: string; label: string }> = {
  'overview': { icon: 'sparkles', label: 'Insights' },
  'manage-assistants': { icon: 'bot', label: 'Manage Assistants' },
  'business-units': { icon: 'briefcase', label: 'Business Units' },
  'workspaces': { icon: 'briefcase', label: 'Workspaces' },
  'departments': { icon: 'network', label: 'Departments' },
  'people': { icon: 'users', label: 'People' },
  'playbooks': { icon: 'sparkles', label: 'Playbooks' },
  'workflows': { icon: 'git-branch', label: 'Workflows' },
  'workflow-runs': { icon: 'play-circle', label: 'Runs' },
  'approvals': { icon: 'user-check', label: 'Approvals' },
  'agents': { icon: 'bot', label: 'Agents' },
  'models': { icon: 'database', label: 'Models' },
  'prompts': { icon: 'file-text', label: 'Prompts' },
  'integrations': { icon: 'plug', label: 'Integrations' },
  'users': { icon: 'users', label: 'Users' },
  'platform-roles': { icon: 'shield', label: 'Platform Roles' },
  'business-roles': { icon: 'user-cog', label: 'Business Roles' },
  'roles': { icon: 'shield', label: 'Roles' },
  'role-mappings': { icon: 'user-check', label: 'Role Assignments' },
  'settings': { icon: 'shield', label: 'Settings' },
  'audit': { icon: 'scroll-text', label: 'Audit' },
  'bu-overview': { icon: 'briefcase', label: 'Overview' },
  'bu-departments': { icon: 'network', label: 'Departments' },
};

/**
 * Get complete module information (icon + color + name)
 * 
 * Usage:
 *   const info = getModuleInfo('business-units');
 *   // Returns: { icon: 'briefcase', iconColor: 'text-purple-600', label: 'Business Units', ... }
 * 
 *   const buInfo = getModuleInfo('bu-overview');
 *   // Returns: { icon: 'briefcase', iconColor: 'text-slate-600', label: 'Overview', ... }
 */
export function getModuleInfo(moduleId: string): ModuleInfo {
  const colors = getAccountModuleColors(moduleId);
  const metadata = ACCOUNT_MODULE_METADATA[moduleId] || { icon: 'grid', label: moduleId };
  
  return {
    icon: metadata.icon,
    iconColor: colors.iconColor,
    iconBg: colors.iconBg,
    border: colors.border,
    hex: colors.hex,
    colorName: colors.name,
    label: metadata.label,
  };
}

