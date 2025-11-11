'use client';

import React from 'react';
import { cn } from '../../../utils';

export interface SubNavTab {
  id: string;
  label: string;
  route: string;
}

export interface SubNavTabsProps {
  tabs: SubNavTab[];
  baseRoute: string;
  className?: string;
  currentPath?: string;
  onNavigate?: (route: string) => void;
}

/**
 * SubNavTabs - Horizontal sub-navigation tabs
 *
 * Used for secondary navigation within a main section (e.g., Budget → Allocations/Movements)
 * Appears below the main PlaybookSubNav when on relevant pages
 *
 * Design Pattern: Linear.app style horizontal tabs
 * - Clean, minimal design
 * - Active state clearly visible
 * - Slightly smaller/subdued compared to main nav
 */
export function SubNavTabs({ tabs, baseRoute, className, currentPath, onNavigate }: SubNavTabsProps) {
  const activePath = currentPath ?? (typeof window !== 'undefined' ? window.location.pathname : '');

  const isActive = (route: string) => {
    if (!activePath) {
      return false;
    }
    if (route === baseRoute) {
      return activePath === baseRoute;
    }
    return activePath === route;
  };

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    if (onNavigate) {
      event.preventDefault();
      onNavigate(route);
    }
  };

  return (
    <div
      className={cn(
        'border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60',
        className
      )}
    >
      <div className="flex items-center gap-1 px-6 h-9">
        {tabs.map((tab) => {
          const active = isActive(tab.route);

          return (
            <a
              key={tab.id}
              href={tab.route}
              onClick={(event) => handleClick(event, tab.route)}
              className={cn(
                'inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
                'hover:bg-muted/50',
                active ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </a>
          );
        })}
      </div>
    </div>
  );
}
