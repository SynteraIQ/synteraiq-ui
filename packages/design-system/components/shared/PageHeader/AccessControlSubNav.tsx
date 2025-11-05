/**
 * AccessControlSubNav Component
 *
 * Preconfigured SubNav for unified access control pages
 * (Users, Platform Roles, Business Roles, Role Assignments)
 *
 * This provides consistent navigation across all user and role management pages,
 * creating a unified "Access Control" hub.
 *
 * Styling: Uses compact variant with purple accent, matching PlaybookSubNav aesthetic
 *
 * This is a convenience wrapper around the generic SubNav component.
 */

'use client';

import { SubNav, type SubNavTab } from './SubNav';
import { subNavAccents } from './SubNavTokens';

export interface AccessControlSubNavProps {
  slug: string;
  currentPath?: string;
  onNavigate?: (href: string) => void;
  className?: string;
}

// Define tabs for access control section
const ACCESS_CONTROL_TABS: SubNavTab[] = [
  {
    key: 'users',
    label: 'Users',
    href: '/users',
  },
  {
    key: 'roles',
    label: 'Platform Roles',
    href: '/roles',
  },
  {
    key: 'business-roles',
    label: 'Business Roles',
    href: '/business-roles',
  },
  {
    key: 'role-assignments',
    label: 'Role Assignments',
    href: '/role-mappings',
  },
];

/**
 * AccessControlSubNav - Preconfigured navigation for access control
 *
 * @example
 * ```tsx
 * <AccessControlSubNav
 *   slug={accountSlug}
 *   currentPath={pathname}
 *   onNavigate={(href) => router.push(href)}
 * />
 * ```
 */
export const AccessControlSubNav = ({
  slug,
  currentPath = '',
  onNavigate,
  className
}: AccessControlSubNavProps) => {
  // Prepend slug to all hrefs
  const tabsWithSlug = ACCESS_CONTROL_TABS.map(tab => ({
    ...tab,
    href: `/${slug}${tab.href}`
  }));

  return (
    <SubNav
      tabs={tabsWithSlug}
      currentPath={currentPath}
      onNavigate={onNavigate}
      className={className}
      ariaLabel="Access Control Navigation"
      variant="compact"
      accentColor={subNavAccents.accessControl.color}
    />
  );
};

AccessControlSubNav.displayName = 'AccessControlSubNav';

