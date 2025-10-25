/**
 * SubNav Component
 * 
 * Generic Linear-style horizontal tab navigation
 * Reusable for any section: playbooks, access control, settings, etc.
 * 
 * Design Principles:
 * - Clean, minimal Linear aesthetic
 * - Active state with bottom border indicator
 * - Smooth hover transitions
 * - Framework-agnostic (no Next.js dependencies)
 */

'use client';

import { cn } from '../../utils';

export interface SubNavTab {
  key: string;
  label: string;
  href: string;
  badge?: string | number; // Optional badge (e.g., count)
}

export interface SubNavProps {
  tabs: SubNavTab[];
  currentPath?: string;
  onNavigate?: (href: string) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * SubNav - Generic horizontal tab navigation
 * 
 * @example
 * ```tsx
 * const tabs = [
 *   { key: 'overview', label: 'Overview', href: '/overview' },
 *   { key: 'settings', label: 'Settings', href: '/settings', badge: '3' },
 * ];
 * 
 * <SubNav 
 *   tabs={tabs}
 *   currentPath={pathname}
 *   onNavigate={(href) => router.push(href)}
 *   ariaLabel="Settings Navigation"
 * />
 * ```
 */
export const SubNav = ({ 
  tabs, 
  currentPath = '', 
  onNavigate, 
  className,
  ariaLabel = 'Navigation'
}: SubNavProps) => {
  const handleNavigate = (href: string) => {
    if (onNavigate) {
      onNavigate(href);
    } else if (typeof window !== 'undefined') {
      window.location.href = href;
    }
  };

  const isActive = (href: string) => {
    // Exact match for current path
    return currentPath === href;
  };

  return (
    <div className={cn('border-b border-border/60', className)}>
      <nav className="flex gap-1 px-6" aria-label={ariaLabel}>
        {tabs.map((tab) => {
          const active = isActive(tab.href);
          return (
            <button
              key={tab.key}
              onClick={() => handleNavigate(tab.href)}
              className={cn(
                'relative px-3 py-2.5 text-sm font-medium transition-colors',
                'hover:text-foreground',
                'focus:outline-none focus:ring-0',
                'flex items-center gap-2',
                active
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-current={active ? 'page' : undefined}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={cn(
                  'text-xs px-1.5 py-0.5 rounded-full',
                  active 
                    ? 'bg-primary/10 text-primary' 
                    : 'bg-muted text-muted-foreground'
                )}>
                  {tab.badge}
                </span>
              )}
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

SubNav.displayName = 'SubNav';

