/**
 * Hook to automatically generate filter configurations from metadata
 * 
 * This removes the need for manual filter configuration on every page.
 * The metadata structure from backend defines what filters are available.
 */

import { useMemo } from 'react';
import type { FilterConfig } from './IQFilterBar';

export interface MetadataStructure {
  departments?: Array<string | { code?: string; name?: string; value?: string }>;
  statuses?: Array<string | { label?: string; value?: string }>;
  types?: Array<string | { label?: string; value?: string }>;
  natures?: Array<string | { label?: string; value?: string }>;
  priorities?: Array<string | { label?: string; value?: string }>;
  categories?: Array<string | { label?: string; value?: string }>;
  cross_util_types?: Array<string | { label?: string; value?: string }>;
  [key: string]: any; // Allow any other fields
}

// Default widths for common filter types (matching ProposalsList style)
const DEFAULT_WIDTHS: Record<string, string> = {
  department: '140px',
  status: '140px',
  type: '140px',
  priority: '120px',
};

/**
 * Automatically generate filter configurations from metadata structure
 */
export function useMetadataFilters(metadata: MetadataStructure | null | undefined): FilterConfig[] {
  return useMemo(() => {
    if (!metadata) return [];

    const filters: FilterConfig[] = [];

    // Map metadata keys to filter configs
    // Only include known filter types, skip computed fields like 'summary', 'budget_range', etc.
    const filterMapping: Record<string, { label: string; width?: string }> = {
      departments: { label: 'Department', width: DEFAULT_WIDTHS.department },
      statuses: { label: 'Status', width: DEFAULT_WIDTHS.status },
      types: { label: 'Type', width: DEFAULT_WIDTHS.type },
      priorities: { label: 'Priority', width: DEFAULT_WIDTHS.priority },
      categories: { label: 'Category', width: '120px' },
      cross_util_types: { label: 'Type', width: '140px' },
    };

    Object.entries(filterMapping).forEach(([key, config]) => {
      const metadataValue = metadata[key];
      if (!metadataValue || !Array.isArray(metadataValue) || metadataValue.length === 0) {
        return; // Skip if no options
      }

      // Normalize options: handle both string[] and object[] formats
      const options = metadataValue.map(item => {
        if (typeof item === 'string') {
          return { value: item, label: item };
        }
        // For departments: use 'name' as both value and label (not 'label' or 'code')
        if (key === 'departments') {
          const name = item.name || item.value || String(item);
          return { value: String(name), label: String(name) };
        }
        // For other filters: value should always come from item.value (raw value from backend)
        // label is for display (might be formatted differently)
        const value = item.value || item.label || item.name || String(item);
        const label = item.label || item.name || item.value || String(item);
        return { value: String(value), label: String(label) };
      });

      filters.push({
        key,
        label: config.label,
        type: 'enum',
        width: config.width || '140px',
        options,
      });
    });

    return filters;
  }, [metadata]);
}

