'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useFetchCapexProposals } from '@/src/features/playbooks/capex/proposals/api/useFetchCapexProposals';
import { Proposal, ProposalStatus } from '@/src/features/playbooks/capex/proposals/model/types';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import { getCurrentFiscalYear } from '@/src/features/platform/budget/utils/budget-utils';
import { useParams, useSearchParams } from 'next/navigation';
import { useIqPanel } from '@synteraiq/design-system';
import { useFetchProposalMetadata } from '@/src/features/playbooks/capex/proposals/api/useFetchProposalMetadata';
import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';

interface ProposalIQContextType {
  proposals: Proposal[];
  paginatedProposals: Proposal[];
  selectedProposal: Proposal | null;
  totalCount: number;
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFilter: string | null;
  setActiveFilter: (filter: string | null) => void;
  filteredProposals: Proposal[];
  fiscalYear: string;
  setFiscalYear: (fiscalYear: string) => void;
  handleProposalClick: (proposal: Proposal) => void;
  handleDetailsTabClick: () => void;
  setSelectedProposal: (proposal: Proposal | null) => void;
  // Filter state for IQFilterBar
  filterValues: Record<string, string>;
  handleFilterChange: (key: string, value: string) => void;
  // Pagination
  currentPage: number;
  totalPages: number;
  pageSize: number;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
}

const ProposalIQContext = createContext<ProposalIQContextType | undefined>(undefined);

interface ProposalIQProviderProps {
  children: React.ReactNode;
}

export function ProposalIQProvider({ children }: ProposalIQProviderProps) {
  const { isShowingChat } = useIqPanel();
  const params = useParams();
  const searchParams = useSearchParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  // Get initial search from URL query params (e.g., ?search=ASO-2026-001)
  const initialSearch = searchParams?.get('search') || '';
  // Get proposalId from URL for auto-selection (e.g., ?proposalId=uuid)
  const urlProposalId = searchParams?.get('proposalId') || '';
  // Get project_id from URL to filter by linked project (e.g., ?project_id=uuid)
  const urlProjectId = searchParams?.get('project_id') || '';

  // Use common pagination hook
  const pagination = usePagination({ initialPageSize: 10 });

  // Use common search hook with debounce - initialize from URL param
  const search = useSearchWithDebounce({
    debounceMs: 300,
    initialValue: initialSearch,
    onSearchChange: () => pagination.resetToFirstPage(),
  });

  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [fiscalYear, setFiscalYear] = useState<string>(getCurrentFiscalYear());

  // Filter state (keys must match useMetadataFilters: departments, statuses, priorities, categories, cross_util_types)
  const [filterValues, setFilterValues] = useState<Record<string, string>>({
    departments: 'all',
    statuses: 'all',
    priorities: 'all',
    categories: 'all',
    cross_util_types: 'all',
  });

  // Fetch metadata for filter options
  const { data: metadata } = useFetchProposalMetadata({
    playbookSlug,
    workspaceSlug,
  });

  // Fetch departments to map names to IDs
  const { data: departmentsResponse } = useFetchDepartments({ page_size: 100 });
  const departments = departmentsResponse?.items || [];

  // Reset to page 1 when filters change
  React.useEffect(() => {
    pagination.resetToFirstPage();
  }, [filterValues]);

  // Map filter values to API parameters
  // Department: convert name to ID using departments API
  const departmentId = useMemo(() => {
    if (filterValues.departments === 'all' || !departments.length) {
      return undefined;
    }
    // Find department by name
    const dept = departments.find((d: any) => {
      const name = d.name || (d as any).department_name;
      return name === filterValues.departments;
    });
    return dept?.id || undefined;
  }, [filterValues.departments, departments]);

  // Extract API filter values (exclude 'all' values)
  const apiFilters = useMemo(() => {
    const status = filterValues.statuses !== 'all' ? filterValues.statuses : undefined;
    const priority = filterValues.priorities !== 'all' ? filterValues.priorities : undefined;
    const category = filterValues.categories !== 'all' ? filterValues.categories : undefined;
    const cross_util_type = filterValues.cross_util_types !== 'all' ? filterValues.cross_util_types : undefined;
    const department_id = departmentId || undefined;
    
    return {
      status,
      priority,
      category,
      cross_util_type,
      department_id,
    };
  }, [filterValues.statuses, filterValues.priorities, filterValues.categories, filterValues.cross_util_types, departmentId]);

  // Fetch proposals with all filters and pagination (backend-driven)
  const { data: proposalsResponse, isLoading } = useFetchCapexProposals({
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search_term: search.debouncedSearchQuery,
    status: apiFilters.status,
    priority: apiFilters.priority,
    category: apiFilters.category,
    cross_util_type: apiFilters.cross_util_type,
    department_id: apiFilters.department_id,
    aop_project_id: urlProjectId || undefined, // Filter by linked project from URL
    pauseRefresh: isShowingChat,
  });

  // Ensure proposals is always an array - all filtering is backend-driven
  const items = proposalsResponse?.items;
  const proposals = Array.isArray(items) ? items : [];
  const totalCount = proposalsResponse?.total ?? 0;

  // All filtering is backend-driven now, so filteredProposals = proposals
  const filteredProposals = proposals;

  // Use the reusable IQ context hook
  const iqState = useIQContext(proposals, isLoading, {
    defaultSidebarTab: 'workflow',
    /**
     * Auto-open workflow sidebar for active proposals
     * 
     * When a proposal is selected, automatically determines which sidebar tab to open:
     * - WORKFLOW TAB: For proposals that need action or are in active workflow states
     *   - Draft: User can edit, submit, or save changes
     *   - Submitted: Shows workflow progress and next steps  
     *   - Pending Approval: Shows current approvers and workflow stage
     *   - In Review: Shows review status and workflow progress
     * 
     * - DETAILS TAB: For completed/final state proposals
     *   - Approved, Rejected, Cancelled: Shows final details and history
     * 
     * The sidebar is automatically opened when any proposal is clicked.
     */
    onItemSelect: (proposal) => {
      const workflowStatuses: ProposalStatus[] = [
        ProposalStatus.DRAFT,
        ProposalStatus.SUBMITTED, 
        ProposalStatus.PENDING_APPROVAL,
        ProposalStatus.IN_REVIEW,
        ProposalStatus.IN_PROGRESS
      ];
      
      if (workflowStatuses.includes(proposal.status)) {
        return 'workflow';
      }
      
      return 'details';
    }
  });

  // Auto-select proposal from URL param when data loads
  React.useEffect(() => {
    if (urlProposalId && proposals.length > 0 && !iqState.selectedItem) {
      const proposal = proposals.find(p => p.id === urlProposalId);
      if (proposal) {
        iqState.handleItemClick(proposal);
      }
    }
  }, [urlProposalId, proposals, iqState.selectedItem, iqState.handleItemClick]);

  // Memoize callback functions to prevent infinite re-renders
  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilterValues(prev => ({ ...prev, [key]: value }));
    // pagination reset handled by useEffect
  }, []);

  const handleActiveFilterChange = useCallback((filter: string | null) => {
    setActiveFilter(filter);
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const value: ProposalIQContextType = useMemo(() => ({
    proposals: proposals,
    paginatedProposals: filteredProposals, // Use filtered proposals
    selectedProposal: iqState.selectedItem,
    totalCount,
    isLoading: iqState.isLoading,
    searchQuery: search.searchQuery,
    setSearchQuery: search.setSearchQuery,
    activeFilter,
    setActiveFilter: handleActiveFilterChange,
    filteredProposals,
    fiscalYear,
    setFiscalYear,
    handleProposalClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    setSelectedProposal: iqState.setSelectedItem,
    // Filter state for IQFilterBar
    filterValues,
    handleFilterChange,
    // Pagination (backend-driven)
    currentPage: pagination.currentPage,
    totalPages: proposalsResponse?.total_pages || 1,
    pageSize: pagination.pageSize,
    handlePageChange: pagination.handlePageChange,
    handlePageSizeChange: pagination.handlePageSizeChange,
  }), [
    proposals,
    filteredProposals,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    totalCount,
    search.searchQuery,
    search.setSearchQuery,
    activeFilter,
    handleActiveFilterChange,
    handleFilterChange,
    filterValues,
    fiscalYear,
    pagination.currentPage,
    pagination.pageSize,
    pagination.handlePageChange,
    pagination.handlePageSizeChange,
    proposalsResponse?.total_pages,
  ]);

  return (
    <ProposalIQContext.Provider value={value}>
      {children}
    </ProposalIQContext.Provider>
  );
}

export function useProposalIQ() {
  const context = useContext(ProposalIQContext);

  if (context === undefined) {
    throw new Error('useProposalIQ must be used within a ProposalIQProvider');
  }

  return context;
}