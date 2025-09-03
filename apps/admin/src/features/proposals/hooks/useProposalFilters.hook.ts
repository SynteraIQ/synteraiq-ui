import { useState, useMemo, useEffect, useRef } from 'react';
import { useProposalFilteredSearch } from '@/src/hooks/useFilteredSearch';

// Define the Proposal type based on your data structure
export interface Proposal {
  id: string;
  proposal_no?: string;
  title?: string;
  description?: string;
  department?: string;
  department_name?: string;
  status?: string;
  priority?: string;
  type?: string;
  amount?: number;
  requested_by?: string;
  created_at?: string;
  updated_at?: string;
  // Add other fields as needed
}

export interface ProposalFilters {
  searchQuery: string;
  department: string;
  status: string;
  type: string;
}

export function useProposalFilters(
  proposals: Proposal[], 
  onFilterProposals: (filteredProposals: Proposal[]) => void
) {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Extract unique departments from proposals
  const departments = useMemo(() => {
    return Array.from(
      new Set(
        proposals
          .map(p => p.department_name || p.department)
          .filter(Boolean)
      )
    ).sort();
  }, [proposals]);

  // Use common filtered search hook
  const {
    data: searchResults,
    isLoading,
    updateFilter,
    clearFilters: clearSearchFilters
  } = useProposalFilteredSearch({
    search: searchQuery,
    department: departmentFilter,
    status: statusFilter,
    type: typeFilter
  });

  // Use search results when available, otherwise use provided proposals
  const filteredProposals = useMemo(() => {
    // If we have active filters and results from API, use those
    if ((searchQuery || statusFilter !== 'all' || typeFilter !== 'all') && searchResults.length > 0) {
      return searchResults;
    }
    
    // Otherwise use provided proposals with local filters
    let filtered = proposals;
    
    // Apply department filter locally
    if (departmentFilter !== 'all') {
      filtered = filtered.filter(p => 
        p.department === departmentFilter || 
        p.department_name === departmentFilter
      );
    }
    
    // Apply status filter locally
    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => 
        p.status?.toLowerCase() === statusFilter.toLowerCase()
      );
    }
    
    // Apply type filter locally
    if (typeFilter !== 'all') {
      filtered = filtered.filter(p => 
        p.type?.toLowerCase() === typeFilter.toLowerCase()
      );
    }
    
    return filtered;
  }, [proposals, searchQuery, departmentFilter, statusFilter, typeFilter, searchResults]);

  // Track if this is the first render
  const isFirstRender = useRef(true);
  
  useEffect(() => {
    // Skip the first render to avoid initial call
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    
    // Call onFilterProposals with the filtered results
    onFilterProposals(filteredProposals);
  }, [filteredProposals]); // eslint-disable-line react-hooks/exhaustive-deps
  // We intentionally exclude onFilterProposals to avoid infinite loops

  // Count proposals by status for summary
  const statusCounts = useMemo(() => {
    return {
      all: proposals.length,
      draft: proposals.filter(p => p.status?.toLowerCase() === 'draft').length,
      pending: proposals.filter(p => p.status?.toLowerCase() === 'pending').length,
      approved: proposals.filter(p => p.status?.toLowerCase() === 'approved').length,
      rejected: proposals.filter(p => p.status?.toLowerCase() === 'rejected').length,
    };
  }, [proposals]);

  const clearFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('all');
    setStatusFilter('all');
    setTypeFilter('all');
    clearSearchFilters();
  };

  return {
    // Filter states
    searchQuery,
    setSearchQuery: (value: string) => {
      setSearchQuery(value);
      updateFilter('search', value);
    },
    departmentFilter,
    setDepartmentFilter: (value: string) => {
      setDepartmentFilter(value);
      updateFilter('department', value);
    },
    statusFilter,
    setStatusFilter: (value: string) => {
      setStatusFilter(value);
      updateFilter('status', value);
    },
    typeFilter,
    setTypeFilter: (value: string) => {
      setTypeFilter(value);
      updateFilter('type', value);
    },
    isSearching: isLoading,

    // Derived data
    departments,
    filteredProposals,
    statusCounts,

    // Actions
    clearFilters,
  };
}