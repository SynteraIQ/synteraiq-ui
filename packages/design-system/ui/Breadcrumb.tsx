'use client';

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '../utils';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: React.ReactNode;
  current?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate?: (path: string) => void;
  className?: string;
  separator?: React.ReactNode;
  /**
   * Query parameters to preserve when navigating
   * Commonly used for: playbook_id, workspace, etc.
   */
  preserveQueryParams?: URLSearchParams;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  onNavigate,
  className,
  separator = <ChevronRight className="h-3 w-3 text-muted-foreground/50" />,
  preserveQueryParams
}) => {
  const handleClick = (item: BreadcrumbItem) => {
    if (item.path && onNavigate && !item.current) {
      // Preserve query params if provided
      let fullPath = item.path;
      if (preserveQueryParams && preserveQueryParams.toString()) {
        fullPath = `${item.path}?${preserveQueryParams.toString()}`;
      }
      onNavigate(fullPath);
    }
  };

  // Do not prepend any global home; keep breadcrumbs scoped to account slug
  const allItems = items;

  return (
    <nav 
      aria-label="Breadcrumb" 
      className={cn(
        "flex items-center space-x-1 text-sm",
        className
      )}
    >
      {allItems.map((item, index) => {
        const isLast = index === allItems.length - 1;
        const isClickable = !isLast && item.path && onNavigate;

        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <span className="mx-1.5">
                {separator}
              </span>
            )}
            
            {isClickable ? (
              <button
                onClick={() => handleClick(item)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-2 py-1 rounded-md",
                  "text-muted-foreground hover:text-foreground",
                  "hover:bg-muted/50 transition-all duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-primary/20"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ) : (
              <span 
                className={cn(
                  "inline-flex items-center gap-1.5 px-2 py-1",
                  isLast ? "text-foreground font-medium" : "text-muted-foreground"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};