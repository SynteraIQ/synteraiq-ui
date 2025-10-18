'use client';

import React from 'react';
import { BackButton } from './BackButton';

interface PageHeaderProps {
  // Navigation
  showBack?: boolean;
  onBack?: () => void;
  
  // Simple header (for list/detail pages)
  title?: string;
  subtitle?: string;
  
  // Actions (right side)
  actions?: React.ReactNode;
  
  // Custom content
  children?: React.ReactNode;
  
  // Styling
  className?: string;
  sticky?: boolean;
}

/**
 * PageHeader - Linear-style page header component
 * 
 * Supports two patterns:
 * 1. Simple header with title + actions (Users, Roles, etc.)
 * 2. Custom content (for complex headers like PlaybookSubNav)
 * 
 * @example
 * // Simple header
 * <PageHeader 
 *   title="Users" 
 *   actions={<Button>Add User</Button>}
 * />
 * 
 * @example
 * // Custom header (e.g., with tabs)
 * <PageHeader>
 *   <PlaybookSubNav playbook={...} tabs={...} />
 * </PageHeader>
 */
export function PageHeader({
  showBack = true,
  onBack,
  title,
  subtitle,
  actions,
  children,
  className = '',
  sticky = true
}: PageHeaderProps) {
  // If children provided, render custom content
  if (children) {
    return <>{children}</>;
  }
  
  // If no title, don't render anything
  if (!title) {
    return null;
  }
  
  // Simple header with title + actions
  const stickyClass = sticky ? 'sticky top-0 z-20' : '';
  
  return (
    <div className={`border-b border-border bg-background ${stickyClass} shadow-sm ${className}`}>
      <div className="px-6 py-3 flex items-center justify-between gap-4">
        {/* Left: Back button + Title */}
        <div className="flex items-center gap-4 min-w-0 flex-1">
          {showBack && <BackButton onClick={onBack} />}
          
          {showBack && <div className="h-6 w-px bg-border flex-shrink-0" />}
          
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold text-foreground truncate">{title}</h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground truncate mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        
        {/* Right: Actions */}
        {actions && (
          <div className="flex items-center gap-2 flex-shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}

