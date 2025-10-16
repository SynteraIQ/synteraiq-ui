/**
 * Pure functions for building navigation items
 * These are testable, reusable, and maintainable
 */

import { PERMISSIONS } from '@synteraiq/compliance-iq';
import type { Playbook } from '@/src/types/playbook';
import type { AccountNavItem, WorkspaceNavItem, PlaybookNavItem, NavContext } from '../types';

/**
 * Get short display name for playbooks (IQ branding)
 */
export function getPlaybookDisplayName(fullName: string): string {
  const shortNames: Record<string, string> = {
    'AI CapEx Assistant': 'CapExIQ',
    'AI Field Engineer': 'FieldIQ',
    'AI Governed Knowledge': 'KnowledgeHub',
    'KnowledgeIQ': 'KnowledgeHub',
    'KnowledgeHub': 'KnowledgeHub',
  };
  return shortNames[fullName] || fullName;
}

/**
 * Build account-level navigation items
 */
export function buildAccountNavItems(accountSlug: string): AccountNavItem[] {
  return [
    {
      type: 'account',
      key: 'overview',
      moduleId: 'overview',
      label: 'Overview',
      href: `/${accountSlug}/account`,
    },
    {
      type: 'account',
      key: 'workspaces',
      moduleId: 'business-units',
      label: 'Business Units',
      href: `/${accountSlug}/account/workspaces`,
      permission: PERMISSIONS.WORKSPACE.READ,
    },
    {
      type: 'account',
      key: 'users',
      moduleId: 'users',
      label: 'Users',
      href: `/${accountSlug}/account/users`,
      permission: PERMISSIONS.USER.READ,
    },
    {
      type: 'account',
      key: 'roles',
      moduleId: 'roles',
      label: 'Roles',
      href: `/${accountSlug}/account/roles`,
      permission: PERMISSIONS.ROLE.READ,
    },
  ];
}

/**
 * Build workspace-level navigation items
 */
export function buildWorkspaceNavItems(
  accountSlug: string,
  workspaceSlug: string
): WorkspaceNavItem[] {
  return [
    {
      type: 'workspace',
      key: 'bu-overview',
      moduleId: 'bu-overview',
      label: 'Overview',
      href: `/${accountSlug}/account/workspaces/${workspaceSlug}`,
    },
    {
      type: 'workspace',
      key: 'bu-departments',
      moduleId: 'bu-departments',
      label: 'Departments',
      href: `/${accountSlug}/account/workspaces/${workspaceSlug}/departments`,
    },
  ];
}

/**
 * Build playbook navigation items from playbook data
 */
export function buildPlaybookNavItems(
  playbooks: Playbook[],
  context: NavContext,
  playbookType: 'standard_product' | 'custom'
): PlaybookNavItem[] {
  const { isAccountLevel, accountSlug, currentBuSlug } = context;
  
  const baseHref = isAccountLevel 
    ? `/${accountSlug}/playbooks` 
    : `/${accountSlug}/account/workspaces/${currentBuSlug}`;

  return playbooks
    .filter(pb => pb.playbook_type === playbookType)
    .map(playbook => ({
      type: 'playbook',
      key: isAccountLevel ? `account-${playbook.slug}` : `bu-${playbook.slug}`,
      label: getPlaybookDisplayName(playbook.name),
      fullLabel: playbook.name,
      description: playbook.description,
      href: `${baseHref}/${playbook.route_base || playbook.slug}`,
      iconName: playbook.icon,
      playbookSlug: playbook.slug,
      moduleId: playbook.slug,
      hasSubModules: (playbook.navigation?.sub_modules?.length || 0) > 0,
      subModules: playbook.navigation?.sub_modules || [],
    }));
}

/**
 * Filter nav items by permission
 */
export function filterByPermissions<T extends { permission?: string }>(
  items: T[],
  hasPermission: (perm: string) => boolean
): T[] {
  return items.filter(item => !item.permission || hasPermission(item.permission));
}

/**
 * Check if a route is active
 */
export function isRouteActive(
  href: string,
  pathname: string | null,
  exact: boolean = false
): boolean {
  if (!pathname) return false;
  return exact ? pathname === href : pathname.startsWith(href);
}

