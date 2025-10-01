'use client';

import { Autocomplete, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@synteraiq/design-system';
import { Search } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { DocumentStatus } from '../../model/types';
import { useDebounce } from '@/src/hooks/useDebounce';

// Status filter options - subset of DocumentStatus that are typically used for filtering
export const DOCUMENT_STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'parsed', label: 'Parsed' },
  { value: 'approved', label: 'Approved' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
  { value: 'failed', label: 'Failed' },
] as const;

export type DocumentStatusFilter = 'all' | DocumentStatus;

export interface Department {
  id: string;
  name: string;
  description?: string;
}

interface DocumentFiltersProps {
  // Core filter values
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedTags: string[];
  onTagsChange: {
    onSelect: (tag: string) => void;
    onRemove: (tag: string) => void;
    onRemoveAll: () => void;
  };
  tagFilterInput: string;
  onTagFilterInputChange: (input: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  departmentFilter?: string;
  onDepartmentFilterChange?: (department: string) => void;

  // Data
  availableTags?: string[];
  isLoadingTags?: boolean;
  availableDepartments?: Department[];
  isLoadingDepartments?: boolean;

  // Optional customization
  showStatusFilter?: boolean;
  showDepartmentFilter?: boolean;
  searchPlaceholder?: string;
  tagPlaceholder?: string;
  className?: string;
}

/**
 * Reusable document filters component for Knowledge module
 * Provides search, tag filtering, and status filtering functionality
 * Responsive design: stacks vertically on mobile, horizontal on desktop
 * Includes debouncing for search and tag input to reduce API calls
 */
export function DocumentFilters({
  searchQuery,
  onSearchChange,
  selectedTags,
  onTagsChange,
  tagFilterInput,
  onTagFilterInputChange,
  statusFilter,
  onStatusFilterChange,
  departmentFilter = 'all',
  onDepartmentFilterChange,
  availableTags = [],
  isLoadingTags = false,
  availableDepartments = [],
  isLoadingDepartments = false,
  showStatusFilter = true,
  showDepartmentFilter = true,
  searchPlaceholder = 'Search documents...',
  tagPlaceholder = 'Filter by tags...',
  className = ''
}: DocumentFiltersProps) {
  // Local state for immediate UI feedback
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [localTagInput, setLocalTagInput] = useState(tagFilterInput);

  // Debounce the values using the existing hook
  const debouncedSearchQuery = useDebounce(localSearchQuery, 500);
  const debouncedTagInput = useDebounce(localTagInput, 500);

  // Sync local state with props when they change externally
  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setLocalTagInput(tagFilterInput);
  }, [tagFilterInput]);

  // Call parent callbacks when debounced values change
  useEffect(() => {
    // Only call if the value actually changed
    if (debouncedSearchQuery !== searchQuery) {
      onSearchChange(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, onSearchChange, searchQuery]);

  useEffect(() => {
    // Only call if the value actually changed
    if (debouncedTagInput !== tagFilterInput) {
      onTagFilterInputChange(debouncedTagInput);
    }
  }, [debouncedTagInput, onTagFilterInputChange, tagFilterInput]);
  return (
    <div className={`flex flex-col sm:flex-row flex-wrap gap-2 ${className}`}>
      {/* Search Input - Full width on mobile, flex-1 on larger screens */}
      <div className="w-full sm:flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
        <Input
          type="text"
          placeholder={searchPlaceholder}
          value={localSearchQuery}
          onChange={(e) => setLocalSearchQuery(e.target.value)}
          className="w-full h-10 pl-10 pr-3 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        />
      </div>

      {/* Tag Filter - Full width on mobile, fixed width on larger screens */}
      <div className="w-full sm:w-80 lg:w-80">
        <Autocomplete
          selectedValues={selectedTags}
          userInput={localTagInput}
          autocompleteSuggestions={availableTags}
          maxShown={1}
          onSelect={onTagsChange.onSelect}
          onRemove={onTagsChange.onRemove}
          onRemoveAll={onTagsChange.onRemoveAll}
          onInputChange={setLocalTagInput}
          placeholder={tagPlaceholder}
          disabled={isLoadingTags}
          className="h-10 w-full"
        />
      </div>

      {/* Status Filter - Full width on mobile, auto width on larger screens */}
      {showStatusFilter && (
        <Select value={statusFilter} onValueChange={onStatusFilterChange}>
          <SelectTrigger className="w-full sm:w-[180px] h-10">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {DOCUMENT_STATUS_FILTER_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Department Filter - Full width on mobile, auto width on larger screens */}
      {showDepartmentFilter && availableDepartments.length > 0 && onDepartmentFilterChange && (
        <Select
          value={departmentFilter}
          onValueChange={onDepartmentFilterChange}
          disabled={isLoadingDepartments}
        >
          <SelectTrigger className="w-full sm:w-[200px] h-10">
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {availableDepartments.map(dept => (
              <SelectItem key={dept.id} value={dept.id}>
                {dept.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}