/**
 * SubNav Component
 * 
 * Generic Linear-style horizontal tab navigation
 * Reusable for any section: playbooks, access control, settings, etc.
 * 
 * Design Principles:
 * - Clean, minimal Linear aesthetic matching PlaybookSubNav
 * - Uses Button components for polished look
 * - Active state with shadow and color
 * - Smooth hover transitions
 * - Framework-agnostic (no Next.js dependencies)
 */

'use client';

import { Button } from '../ui/Button/Button';
import { cn } from '../../../utils';

export interface SubNavTab {
  key: string;
  label: string;
  href: string;
  badge?: string | number; // Optional badge (e.g., count)
  description?: string; // Optional tooltip description
}

export interface SubNavProps {
  tabs: SubNavTab[];
  currentPath?: string;
  onNavigate?: (href: string) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * SubNav - Generic horizontal tab navigation matching PlaybookSubNav style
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
    <div className={cn('border-b border-border/60 bg-background sticky top-0 z-20', className)}>
      <div className="px-6">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          <nav className="flex items-center gap-1.5" aria-label={ariaLabel}>
            {tabs.map((tab) => {
              const active = isActive(tab.href);
              return (
                <Button
                  key={tab.key}
                  variant={active ? 'default' : 'ghost'}
                  size="sm"
                  className={cn(
                    'px-3.5 text-xs font-medium whitespace-nowrap transition-all',
                    active 
                      ? 'shadow-sm' 
                      : 'hover:bg-accent/50 text-muted-foreground hover:text-foreground'
                  )}
                  onClick={() => handleNavigate(tab.href)}
                  title={tab.description}
                  aria-current={active ? 'page' : undefined}
                >
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className={cn(
                      'ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                      active 
                        ? 'bg-background/20 text-background' 
                        : 'bg-muted text-muted-foreground'
                    )}>
                      {tab.badge}
                    </span>
                  )}
                </Button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
};

SubNav.displayName = 'SubNav';

