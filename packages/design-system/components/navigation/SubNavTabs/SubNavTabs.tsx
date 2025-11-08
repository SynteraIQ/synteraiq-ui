'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@synteraiq/design-system/lib/utils';

export interface SubNavTab {
  id: string;
  label: string;
  route: string;
}

export interface SubNavTabsProps {
  tabs: SubNavTab[];
  baseRoute: string;
  className?: string;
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
export function SubNavTabs({ tabs, baseRoute, className }: SubNavTabsProps) {
  const pathname = usePathname();

  const isActive = (route: string) => {
    // Exact match for base route
    if (route === baseRoute) {
      return pathname === baseRoute;
    }
    // Match for sub-routes
    return pathname === route;
  };

  return (
    <div className={cn(
      "border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      className
    )}>
      <div className="flex items-center gap-1 px-6 h-9">
        {tabs.map((tab) => {
          const active = isActive(tab.route);

          return (
            <Link
              key={tab.id}
              href={tab.route}
              className={cn(
                "inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                "hover:bg-muted/50",
                active
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
