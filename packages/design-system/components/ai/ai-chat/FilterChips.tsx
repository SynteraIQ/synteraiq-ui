'use client';

import React from 'react';
import { X, XCircle } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { ChatChip } from './ChatChip';

export interface FilterChip {
  key: string;
  label: string;
  value: string;
}

export interface FilterChipsProps {
  filters: Record<string, any>;
  onRemove: (filterKey: string) => void;
  onClear: () => void;
  className?: string;
}

/**
 * FilterChips Component
 *
 * Displays active filters as removable chips above chat responses.
 * Uses ChatChip for consistent styling with Google Gemini aesthetic.
 *
 * Features:
 * - Converts filter key-value pairs into labeled chips
 * - Individual filter removal
 * - "Clear all" action
 * - Horizontal scrollable layout
 *
 * Usage:
 * ```tsx
 * <FilterChips
 *   filters={{ status: 'active', department: 'Engineering' }}
 *   onRemove={(key) => console.log(`Remove ${key}`)}
 *   onClear={() => console.log('Clear all')}
 * />
 * ```
 */
export const FilterChips: React.FC<FilterChipsProps> = ({
  filters,
  onRemove,
  onClear,
  className,
}) => {
  // Convert filters object to array of chips
  const chips = React.useMemo(() => {
    if (!filters || typeof filters !== 'object') {
      return [];
    }

    return Object.entries(filters)
      .filter(([_, value]) => value !== null && value !== undefined && value !== '')
      .map(([key, value]) => ({
        key,
        label: formatFilterLabel(key),
        value: formatFilterValue(value),
      }));
  }, [filters]);

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className={cn('flex items-center gap-2 mb-3', className)}>
      {/* Filter label */}
      <span className="text-xs text-muted-foreground flex-shrink-0">Filtered by:</span>

      {/* Scrollable chip container */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1">
        {chips.map((chip) => (
          <div
            key={chip.key}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0',
              'px-2.5 py-1 text-xs rounded-full',
              'bg-primary/10 border border-primary/30',
              'text-primary font-medium',
              'transition-all duration-200',
              'hover:bg-primary/20 hover:border-primary/50'
            )}
          >
            <span>
              {chip.label}: <span className="font-semibold">{chip.value}</span>
            </span>
            <button
              onClick={() => onRemove(chip.key)}
              className={cn(
                'flex-shrink-0 rounded-full p-0.5',
                'hover:bg-primary/20 active:bg-primary/30',
                'transition-colors duration-150',
                'focus:outline-none focus:ring-2 focus:ring-primary/50'
              )}
              aria-label={`Remove ${chip.label} filter`}
              type="button"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        {/* Clear all button */}
        {chips.length > 1 && (
          <button
            onClick={onClear}
            className={cn(
              'inline-flex items-center gap-1 whitespace-nowrap flex-shrink-0',
              'px-2.5 py-1 text-xs rounded-full',
              'bg-muted/40 border border-border/30',
              'text-muted-foreground font-medium',
              'hover:bg-muted/60 hover:border-border/50 hover:text-foreground',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-primary/30'
            )}
            type="button"
            aria-label="Clear all filters"
          >
            <XCircle className="h-3 w-3" />
            <span>Clear all</span>
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Format filter key into human-readable label
 */
function formatFilterLabel(key: string): string {
  // Handle common keys
  const labelMap: Record<string, string> = {
    status: 'Status',
    department_id: 'Department',
    department_name: 'Department',
    department_filter: 'Department',
    role_id: 'Role',
    role_name: 'Role',
    search_term: 'Search',
    created_by_me: 'My items',
    my_approvals: 'My approvals',
    priority: 'Priority',
    category: 'Category',
    fiscal_year: 'Fiscal year',
    fiscal_year_filter: 'Fiscal year',
    status_filter: 'Status',
    start_date: 'Since',
    entity_type: 'Entity',
    action: 'Action',
  };

  if (labelMap[key]) {
    return labelMap[key];
  }

  // Convert snake_case to Title Case
  return key
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format filter value for display
 */
function formatFilterValue(value: any): string {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'number') {
    return value.toString();
  }

  if (typeof value === 'string') {
    // Convert snake_case status values to Title Case
    if (value.includes('_')) {
      return value
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
    
    // Title case for single words
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  return String(value);
}

export default FilterChips;

