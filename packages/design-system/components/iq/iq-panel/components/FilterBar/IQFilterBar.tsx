'use client';

/**
 * Framework-level Filter Bar for IQ Panels
 * 
 * Reusable filter component that works with all IQ contexts automatically.
 * Provides consistent UI/UX across all list pages in IQ panels.
 * 
 * Two modes:
 * 1. Manual: Pass `filters` prop with explicit configuration
 * 2. Automatic: Pass `metadata` prop and filters are auto-generated
 */

import React, { useMemo, useCallback } from 'react';
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Button } from '@synteraiq/design-system';
import { Search, X, MessageSquare } from 'lucide-react';
import { useMetadataFilters, type MetadataStructure } from './useMetadataFilters';
import { useIqPanel } from '../IqPanelProvider';

export interface FilterConfig {
  key: string;
  label: string;
  type: 'enum' | 'text' | 'number' | 'date' | 'reference';
  options?: Array<{ value: string; label: string }>; // For enum/reference
  placeholder?: string;
  width?: string; // CSS width (e.g., '120px', '140px')
  extractOptionsFromData?: (data: any[]) => string[]; // For dynamic options
}

export interface IQFilterBarProps {
  // Search
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchPlaceholder?: string;

  // Filters configuration (manual mode)
  filters?: FilterConfig[];
  
  // Metadata (automatic mode) - if provided, filters are auto-generated
  metadata?: MetadataStructure | null;
  
  // Filter values (controlled)
  filterValues: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  
  // Data source for extracting dynamic filter options (fallback if metadata not available)
  data?: any[];
  
  // Results count
  filteredCount?: number;
  totalCount?: number;
  
  // Custom className
  className?: string;
}

export function IQFilterBar({
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters: manualFilters,
  metadata,
  filterValues,
  onFilterChange,
  data = [],
  filteredCount,
  totalCount,
  className = '',
}: IQFilterBarProps) {
  // Auto-generate filters from metadata if provided, otherwise use manual filters
  const autoFilters = useMetadataFilters(metadata);
  const filters = manualFilters || autoFilters;

  // Extract dynamic options for filters that need them
  const filterOptions = useMemo(() => {
    const options: Record<string, Array<{ value: string; label: string }>> = {};
    
    filters.forEach(filter => {
      if (filter.extractOptionsFromData) {
        // Always try to extract, even if data is empty (might be initial render)
        try {
          const values = filter.extractOptionsFromData(data || []);
          if (Array.isArray(values) && values.length > 0) {
            options[filter.key] = values.map(val => ({ value: val, label: val }));
          } else {
            // If extraction returns empty, still initialize as empty array so filter shows
            options[filter.key] = [];
            // Debug: log when extraction returns empty
            if (data && data.length > 0) {
              console.debug(`Filter ${filter.key}: No values extracted from ${data.length} items`);
            }
          }
        } catch (error) {
          console.warn(`Failed to extract options for filter ${filter.key}:`, error);
          options[filter.key] = [];
        }
      } else if (filter.options) {
        options[filter.key] = filter.options;
      } else {
        // Initialize empty array for enum filters without options
        if (filter.type === 'enum') {
          options[filter.key] = [];
        }
      }
    });
    
    return options;
  }, [filters, data]);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    if (searchQuery.trim()) return true;
    return Object.values(filterValues).some(value => value !== 'all' && value !== '');
  }, [searchQuery, filterValues]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    onSearchChange('');
    filters.forEach(filter => {
      onFilterChange(filter.key, 'all');
    });
  }, [onSearchChange, filters, onFilterChange]);

  // Chat toggle from IQPanel context
  const iqPanelContext = useIqPanel();
  const isShowingChat = iqPanelContext?.isShowingChat ?? false;
  const setIsShowingChat = iqPanelContext?.setIsShowingChat;
  const showChatEnabled = iqPanelContext?.showChatEnabled ?? false;

  // Memoize chat toggle handler to prevent infinite loops
  const handleChatToggle = useCallback(() => {
    if (setIsShowingChat) {
      setIsShowingChat(!isShowingChat);
    }
  }, [isShowingChat, setIsShowingChat]);

  return (
    <div className={`flex items-center gap-1.5 py-1.5 border-b border-border/40 overflow-x-auto ${className}`} style={{ scrollbarWidth: 'thin' }}>
      {/* Search */}
      <div className="relative flex-shrink-0 w-[200px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8 h-8 text-sm"
        />
      </div>

      {/* Dynamic Filters */}
      {filters.map(filter => {
        const options = filterOptions[filter.key] || [];
        const currentValue = filterValues[filter.key] || 'all';
        const width = filter.width || 'w-[140px]';
        // Extract width value for inline style override
        const widthMatch = width.match(/w-\[(.+?)\]/);
        const widthValue = widthMatch ? widthMatch[1] : '140px';

        // Get "All X" label - special case for departments, proper pluralization for others
        const getAllLabel = () => {
          if (filter.key === 'departments') {
            return 'All Dept';
          }
          // Proper pluralization
          const pluralMap: Record<string, string> = {
            'Status': 'Statuses',
            'Type': 'Types',
            'Priority': 'Priorities',
          };
          const plural = pluralMap[filter.label] || `${filter.label}s`;
          return `All ${plural}`;
        };

        // Always render the filter, even if no options yet (data might be loading)
        return (
          <div key={filter.key} className="flex-shrink-0" style={{ width: widthValue }}>
            <Select
              value={currentValue}
              onValueChange={(value) => onFilterChange(filter.key, value)}
            >
              <SelectTrigger className="h-8 text-sm w-full">
                <SelectValue placeholder={filter.placeholder || filter.label} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{getAllLabel()}</SelectItem>
                {options.length > 0 ? (
                  options.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-options" disabled>No options available</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        );
      })}

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-8 text-xs flex-shrink-0"
        >
          <X className="h-3.5 w-3.5 mr-1" />
          Clear
        </Button>
      )}

      {/* Results Count */}
      {(filteredCount !== undefined || totalCount !== undefined) && (
        <div className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0">
          {filteredCount !== undefined ? filteredCount : '—'} of {totalCount !== undefined ? totalCount : '—'}
        </div>
      )}

      {/* Chat Toggle Button - Prominent primary action with AI-themed purple gradient */}
      {showChatEnabled && (
        <Button
          variant="outline"
          size="default"
          onClick={handleChatToggle}
          disabled={!setIsShowingChat}
          className={`
            flex-shrink-0 gap-2 ml-auto shadow-sm hover:shadow-md font-medium
            ${isShowingChat 
              ? 'bg-purple-600 text-white border-purple-600 hover:bg-purple-700 hover:border-purple-700' 
              : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white border-purple-600 hover:from-purple-600 hover:to-purple-700 hover:border-purple-700'
            }
          `}
          title={isShowingChat ? "Hide chat" : "Ask AI"}
        >
          <MessageSquare className="h-4 w-4" />
          {isShowingChat ? 'Hide Chat' : 'Ask AI'}
        </Button>
      )}
    </div>
  );
}

