import { useState, useMemo, useEffect, useRef } from 'react';
import { useApprovalFilteredSearch } from '@/src/hooks/useFilteredSearch';

// Define the Approval type based on your data structure
export interface Approval {
  id: string;
  proposal_id?: string;
  proposal_name?: string;
  department?: string;
  department_name?: string;
  status?: string;
  priority?: string;
  requested_by?: string;
  requested_date?: string;
  amount?: number;
  type?: string;
  // Add other fields as needed
}

export interface ApprovalFilters {
  searchQuery: string;
  department: string;
  status: string;
  priority: string;
}

export function useApprovalFilters(
  approvals: Approval[], 
  onFilterApprovals: (filteredApprovals: Approval[]) => void
) {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  // Extract unique departments from approvals
  const departments = useMemo(() => {
    return Array.from(
      new Set(
        approvals
          .map(a => a.department_name || a.department)
          .filter(Boolean)
      )
    ).sort();
  }, [approvals]);

  // Use common filtered search hook
  const {
    data: searchResults,
    isLoading,
    updateFilter,
    clearFilters: clearSearchFilters
  } = useApprovalFilteredSearch({
    search: searchQuery,
    department: departmentFilter,
    status: statusFilter,
    priority: priorityFilter
  });

  // Use search results when available, otherwise use provided approvals
  const filteredApprovals = useMemo(() => {
    // If we have active filters and results from API, use those
    if ((searchQuery || statusFilter !== 'all' || priorityFilter !== 'all') && searchResults.length > 0) {
      return searchResults;
    }
    
    // Otherwise use provided approvals with local filters
    let filtered = approvals || [];
    
    // Apply department filter locally
    if (departmentFilter !== 'all') {
      filtered = filtered.filter(a => 
        a.department === departmentFilter || 
        a.department_name === departmentFilter
      );
    }
    
    // Apply status filter locally
    if (statusFilter !== 'all') {
      filtered = filtered.filter(a => 
        a.status?.toLowerCase() === statusFilter.toLowerCase()
      );
    }
    
    // Apply priority filter locally
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(a => 
        a.priority?.toLowerCase() === priorityFilter.toLowerCase()
      );
    }
    
    return filtered;
  }, [approvals, searchQuery, departmentFilter, statusFilter, priorityFilter, searchResults]);

  // Use ref to track previous filtered approvals to avoid unnecessary calls
  const prevFilteredApprovalsRef = useRef<Approval[]>([]);
  
  useEffect(() => {
    // Only call onFilterApprovals if the filtered results actually changed
    const hasChanged = filteredApprovals.length !== prevFilteredApprovalsRef.current.length ||
      filteredApprovals.some((a: Approval, i: number) => a.id !== prevFilteredApprovalsRef.current[i]?.id);
    
    if (hasChanged) {
      prevFilteredApprovalsRef.current = filteredApprovals;
      onFilterApprovals(filteredApprovals);
    }
  }, [filteredApprovals]); // eslint-disable-line react-hooks/exhaustive-deps
  // We intentionally exclude onFilterApprovals to avoid infinite loops

  // Count approvals by status for summary
  const statusCounts = useMemo(() => {
    return {
      all: approvals.length,
      pending: approvals.filter(a => a.status?.toLowerCase() === 'pending').length,
      approved: approvals.filter(a => a.status?.toLowerCase() === 'approved').length,
      rejected: approvals.filter(a => a.status?.toLowerCase() === 'rejected').length,
    };
  }, [approvals]);

  const clearFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('all');
    setStatusFilter('all');
    setPriorityFilter('all');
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
    priorityFilter,
    setPriorityFilter: (value: string) => {
      setPriorityFilter(value);
      updateFilter('priority', value);
    },
    isSearching: isLoading,

    // Derived data
    departments,
    filteredApprovals,
    statusCounts,

    // Actions
    clearFilters,
  };
}