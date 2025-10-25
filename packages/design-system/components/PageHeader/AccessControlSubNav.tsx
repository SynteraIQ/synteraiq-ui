/**
 * AccessControlSubNav Component
 * 
 * Linear-style horizontal navigation for access control pages
 * (Roles, Business Roles, Role Assignments)
 */

'use client';

import { cn } from '../../utils';

export interface AccessControlTab {
  key: string;
  label: string;
  href: string;
}

export interface AccessControlSubNavProps {
  slug: string;
  currentPath?: string;
  onNavigate?: (href: string) => void;
  className?: string;
}

// Define tabs for access control section
const ACCESS_CONTROL_TABS: AccessControlTab[] = [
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

export const AccessControlSubNav = ({ slug, currentPath = '', onNavigate, className }: AccessControlSubNavProps) => {
  const handleNavigate = (href: string) => {
    if (onNavigate) {
      onNavigate(`/${slug}${href}`);
    } else if (typeof window !== 'undefined') {
      window.location.href = `/${slug}${href}`;
    }
  };

  const isActive = (href: string) => {
    return currentPath === `/${slug}${href}`;
  };

  return (
    <div className={cn('border-b border-border/60', className)}>
      <nav className="flex gap-1 px-6" aria-label="Access Control Navigation">
        {ACCESS_CONTROL_TABS.map((tab) => {
          const active = isActive(tab.href);
          return (
            <button
              key={tab.key}
              onClick={() => handleNavigate(tab.href)}
              className={cn(
                'relative px-3 py-2.5 text-sm font-medium transition-colors',
                'hover:text-foreground',
                'focus:outline-none focus:ring-0',
                active
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-current={active ? 'page' : undefined}
            >
              {tab.label}
              {active && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

AccessControlSubNav.displayName = 'AccessControlSubNav';

