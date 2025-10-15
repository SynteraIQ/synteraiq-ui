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
 * Account module colors (for account management pages)
 */
export const ACCOUNT_MODULE_COLORS: Record<string, PlaybookColorScheme> = {
  'business-units': {
    border: 'border-l-purple-500',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    hex: '#a855f7',
    name: 'Purple'
  },
  'users': {
    border: 'border-l-indigo-500',
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    hex: '#6366f1',
    name: 'Indigo'
  },
  'roles': {
    border: 'border-l-cyan-500',
    iconBg: 'bg-cyan-50',
    iconColor: 'text-cyan-600',
    hex: '#06b6d4',
    name: 'Cyan'
  },
  'settings': {
    border: 'border-l-violet-500',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    hex: '#8b5cf6',
    name: 'Violet'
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
 * Type helper for account module IDs
 */
export type AccountModuleId = keyof typeof ACCOUNT_MODULE_COLORS;

