/**
 * SubNav Component
 *
 * Generic Linear-style horizontal tab navigation
 * Reusable for any section: playbooks, access control, settings, etc.
 *
 * Design Principles:
 * - Clean, minimal Linear aesthetic matching PlaybookSubNav
 * - Token-based styling for consistency
 * - Supports both 'compact' and 'default' variants
 * - Optional accent color theming
 * - Framework-agnostic (no Next.js dependencies)
 */

'use client';

import { Button } from '../ui/Button/Button';
import { cn } from '../../../utils';
import { getSubNavClasses, subNavTokens } from './SubNavTokens';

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
  variant?: 'compact' | 'default'; // Styling variant
  accentColor?: string; // Optional accent color for active state (e.g., '#8b5cf6')
}

/**
 * SubNav - Generic horizontal tab navigation matching PlaybookSubNav style
 *
 * @example
 * ```tsx
 * // Default variant (spacious)
 * <SubNav
 *   tabs={tabs}
 *   currentPath={pathname}
 *   onNavigate={(href) => router.push(href)}
 * />
 *
 * // Compact variant (like PlaybookSubNav)
 * <SubNav
 *   tabs={tabs}
 *   currentPath={pathname}
 *   onNavigate={(href) => router.push(href)}
 *   variant="compact"
 *   accentColor="#8b5cf6"
 * />
 * ```
 */
export const SubNav = ({
  tabs,
  currentPath = '',
  onNavigate,
  className,
  ariaLabel = 'Navigation',
  variant = 'default',
  accentColor,
}: SubNavProps) => {
  const classes = getSubNavClasses(variant);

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

  // For compact variant, use plain buttons
  if (variant === 'compact') {
    return (
      <div className={cn(classes.container, className)}>
        <nav className={classes.nav} aria-label={ariaLabel}>
          {tabs.map((tab) => {
            const active = isActive(tab.href);
            return (
              <button
                key={tab.key}
                onClick={() => handleNavigate(tab.href)}
                className={cn(
                  classes.button,
                  'whitespace-nowrap',
                  active ? classes.buttonActive : classes.buttonDefault
                )}
                style={active && accentColor ? {
                  color: accentColor,
                  backgroundColor: `${accentColor}15`
                } : undefined}
                title={tab.description}
                aria-current={active ? 'page' : undefined}
              >
                {tab.label}
                {tab.badge !== undefined && (
                  <span className={cn(
                    'ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                    active && accentColor
                      ? 'bg-background/20 text-background'
                      : 'bg-muted text-muted-foreground'
                  )}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  // Default variant - uses Button component
  return (
    <div className={cn(classes.container, 'sticky top-0 z-20', className)}>
      <div className="px-6">
        <div className="flex items-center overflow-x-auto scrollbar-hide">
          <nav className={classes.nav} aria-label={ariaLabel}>
            {tabs.map((tab) => {
              const active = isActive(tab.href);
              return (
                <Button
                  key={tab.key}
                  variant={active ? 'default' : 'ghost'}
                  size="sm"
                  className={cn(
                    classes.button,
                    'whitespace-nowrap',
                    active ? classes.buttonActive : classes.buttonDefault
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

