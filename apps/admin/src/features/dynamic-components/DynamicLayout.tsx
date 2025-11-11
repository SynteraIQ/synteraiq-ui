'use client';

/**
 * DynamicLayout Component
 * 
 * Grid-based layout container for organizing child components.
 * Supports recursive rendering, responsive breakpoints, and flexible direction.
 */

import React from 'react';
import { cn } from '@synteraiq/design-system';

/**
 * Props for DynamicLayout component
 */
export interface DynamicLayoutProps {
  /** Child component schemas to render (or rendered React nodes) */
  children?: React.ReactNode;
  /** Layout direction */
  direction?: 'row' | 'column';
  /** Gap between child components (Tailwind spacing) */
  gap?: string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * DynamicLayout - Flexible grid layout for dynamic components
 */
export function DynamicLayout({
  children = [],
  direction = 'column',
  gap = '4',
  className = '',
}: DynamicLayoutProps) {
  // Generate layout classes based on direction and gap
  // Detect if CSS Grid is being used to avoid flex/grid conflicts
  const isUsingGrid = className?.includes('grid');
  
  const layoutClasses = cn(
    'w-full',
    // Only apply flex classes if NOT using CSS Grid
    !isUsingGrid && (direction === 'row' ? 'flex flex-row flex-wrap' : 'flex flex-col'),
    gap && `gap-${gap}`,
    className
  );

  return (
    <div className={layoutClasses}>
      {/* Children will be rendered by DynamicRenderer */}
      {children as React.ReactNode}
    </div>
  );
}

export default DynamicLayout;

