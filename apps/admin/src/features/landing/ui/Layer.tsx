'use client';

import React from 'react';
import { LandingCard, LandingCardProps } from './LandingCard';
import { cn } from '@synteraiq/design-system';

export interface LayerProps {
  title: string;
  description?: string;
  items: LandingCardProps[];
  priority?: number | 'high' | 'medium' | 'low';
  className?: string;
  gridCols?: 2 | 3 | 4 | 5;
}

export function Layer({
  title,
  description,
  items,
  priority = 2,
  className,
  gridCols
}: LayerProps) {
  // Auto-determine grid columns based on item count if not specified
  const cols = gridCols || (items.length <= 3 ? 3 : items.length === 4 ? 4 : 5);

  // Grid configuration based on number of columns
  const gridConfig = {
    2: 'grid-cols-1 sm:grid-cols-2 gap-5',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5',
    5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5'
  };

  // Convert numeric priority to string-based priority
  const getPriorityLevel = (p: number | 'high' | 'medium' | 'low'): 'high' | 'medium' | 'low' => {
    if (typeof p === 'string') return p;
    if (p <= 1) return 'high';
    if (p <= 3) return 'medium';
    return 'low';
  };

  const priorityLevel = getPriorityLevel(priority);

  // Priority-based styling
  const priorityStyles = {
    high: {
      title: 'text-lg font-bold text-gray-900 dark:text-gray-100',
      container: ''
    },
    medium: {
      title: 'text-base font-semibold text-gray-900 dark:text-gray-100',
      container: ''
    },
    low: {
      title: 'text-sm font-medium text-gray-900 dark:text-gray-100',
      container: 'opacity-90'
    }
  };

  return (
    <section className={cn("space-y-4", priorityStyles[priorityLevel].container, className)}>
      {/* Layer Header */}
      <header className="flex flex-col gap-1">
        <h2 className={priorityStyles[priorityLevel].title}>
          {title}
        </h2>
        {description && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {description}
          </p>
        )}
      </header>

      {/* Items Grid */}
      <div className={cn(
        "grid",
        gridConfig[cols]
      )}>
        {items.map((item, index) => (
          <LandingCard
            key={item.id || `${item.title}-${index}`}
            {...item}
          />
        ))}
      </div>
    </section>
  );
}