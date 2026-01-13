/**
 * TypeScript types for LeftNav component
 * Production-grade type definitions
 */

export type NavItemType = 'account' | 'workspace' | 'playbook' | 'submodule';

/**
 * Navigation section with heading and items
 * Used for grouping navigation items with visual separators (Linear style)
 */
export interface NavSection {
  heading?: string; // Optional heading (e.g., "AUTOMATION", "RBAC")
  items: BaseNavItem[];
}

export interface BaseNavItem {
  key: string;
  label: string;
  href: string;
  moduleId?: string;
  permission?: string;
}

export interface AccountNavItem extends BaseNavItem {
  type: 'account';
  moduleId: string;
}

export interface WorkspaceNavItem extends BaseNavItem {
  type: 'workspace';
  moduleId: string;
}

export interface PlaybookNavItem extends BaseNavItem {
  type: 'playbook';
  iconName: string;
  playbookSlug: string;
  fullLabel: string;
  description?: string;
  hasSubModules?: boolean;
  subModules?: SubModuleNavItem[];
}

export interface SubModuleNavItem {
  id: string;
  label: string;
  route: string;
  description?: string;
  required_permission?: string;
}

export type NavItem = AccountNavItem | WorkspaceNavItem | PlaybookNavItem;

/**
 * Navigation context type
 */
export interface NavContext {
  isAccountLevel: boolean;
  isInsideBU: boolean;
  currentBuSlug: string;
  currentWorkspaceId?: string;
  accountSlug: string;
}

/**
 * Navigation state type
 */
export interface NavState {
  expandedPlaybookIds: string[];
  selectedPlaybookId: string | null;
  showWorkspaceSelector: boolean;
}

/**
 * Type guards
 */
export function isPlaybookNavItem(item: NavItem): item is PlaybookNavItem {
  return item.type === 'playbook';
}

export function isAccountNavItem(item: NavItem): item is AccountNavItem {
  return item.type === 'account';
}

export function isWorkspaceNavItem(item: NavItem): item is WorkspaceNavItem {
  return item.type === 'workspace';
}

