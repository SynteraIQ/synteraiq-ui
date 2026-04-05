'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { useFetchCapexProposals } from '@/src/features/playbooks/capex/proposals/api/useFetchCapexProposals';
import { Proposal, ProposalStatus } from '@/src/features/playbooks/capex/proposals/model/types';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import { usePlaybookFromRoute } from '@/src/features/platform/playbooks/hooks/usePlaybookFromRoute';
import { useAccessibleDepartments } from '@/src/features/platform/auth/hooks/useAccessibleDepartments';
import { useParams, useSearchParams } from 'next/navigation';
import { useIqPanel } from '@synteraiq/design-system';

interface ProposalIQContextType {
  proposals: Proposal[];
  paginatedProposals: Proposal[];
  selectedProposal: Proposal | null;
  totalCount: number;
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  fiscalYear: string;
  setFiscalYear: (fiscalYear: string) => void;
  /** Available fiscal years from backend metadata */
  fiscalYears: number[];
  /** Current fiscal year from backend metadata */
  currentFiscalYear: number | undefined;
  handleProposalClick: (proposal: Proposal) => void;
  handleDetailsTabClick: () => void;
  setSelectedProposal: (proposal: Proposal | null) => void;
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

  const { departmentIds, isAdmin, isLoading: deptLoading } = useAccessibleDepartments();

  const deptParam = useMemo(() => {
    if (deptLoading || isAdmin || departmentIds.length !== 1) return undefined;
    return departmentIds[0];
  }, [deptLoading, isAdmin, departmentIds]);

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

  // Get fiscal year data from playbook (single source of truth)
  const { playbook } = usePlaybookFromRoute();

  const [fiscalYear, setFiscalYear] = useState<string>('');

  // Set fiscal year from playbook when it loads
  useEffect(() => {
    if (playbook?.current_fiscal_year && !fiscalYear) {
      // Convert numeric fiscal year (2026) to string format (2025-2026)
      const fy = playbook.current_fiscal_year;
      setFiscalYear(`${fy - 1}-${fy}`);
    }
  }, [playbook?.current_fiscal_year, fiscalYear]);

  // Fetch proposals with search and pagination (backend-driven)
  const { data: proposalsResponse, isLoading } = useFetchCapexProposals({
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search_term: search.debouncedSearchQuery,
    aop_project_id: urlProjectId || undefined,
    department_id: deptParam,
    pauseRefresh: isShowingChat,
  });

  // Ensure proposals is always an array
  const items = proposalsResponse?.items;
  const proposals = Array.isArray(items) ? items : [];
  const totalCount = proposalsResponse?.total ?? 0;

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

  // Memoize the context value to prevent unnecessary re-renders
  const value: ProposalIQContextType = useMemo(() => ({
    proposals: proposals,
    paginatedProposals: proposals,
    selectedProposal: iqState.selectedItem,
    totalCount,
    isLoading: iqState.isLoading,
    searchQuery: search.searchQuery,
    setSearchQuery: search.setSearchQuery,
    fiscalYear,
    setFiscalYear,
    fiscalYears: playbook?.fiscal_years || [],
    currentFiscalYear: playbook?.current_fiscal_year,
    handleProposalClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    setSelectedProposal: iqState.setSelectedItem,
    // Pagination (backend-driven)
    currentPage: pagination.currentPage,
    totalPages: proposalsResponse?.total_pages || 1,
    pageSize: pagination.pageSize,
    handlePageChange: pagination.handlePageChange,
    handlePageSizeChange: pagination.handlePageSizeChange,
  }), [
    proposals,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    totalCount,
    search.searchQuery,
    search.setSearchQuery,
    fiscalYear,
    playbook?.fiscal_years,
    playbook?.current_fiscal_year,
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