'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useFetchCapexProposals } from '@/src/features/capex/proposals/api/useFetchCapexProposals';
import { Proposal, ProposalStatus } from '@/src/features/capex/proposals/model/types';
import { useIQContext } from '@/src/shared/hooks/useIQContext';
import { getCurrentFiscalYear } from '@/src/features/shared/budget/utils/budget-utils';
import { useSearchParams, usePathname } from 'next/navigation';
import { usePlaybooks } from '@/src/shared/hooks/usePlaybooks';
import { usePlaybookRoute } from '@/src/contexts/PlaybookRouteContext';
import { useDebounce } from '@/src/shared/hooks/useDebounce';

interface ProposalIQContextType {
  proposals: Proposal[];
  paginatedProposals: Proposal[];
  selectedProposal: Proposal | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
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
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  setSelectedProposal: (proposal: Proposal | null) => void;
}

const ProposalIQContext = createContext<ProposalIQContextType | undefined>(undefined);

interface ProposalIQProviderProps {
  children: React.ReactNode;
}

export function ProposalIQProvider({ children }: ProposalIQProviderProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(100); // Max allowed by backend for client-side filtering (Linear-style)
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [fiscalYear, setFiscalYear] = useState<string>(getCurrentFiscalYear());

  // Debounce search query
  const debouncedSearch = useDebounce(searchQuery, 300);

  const pathname = usePathname();
  const isNewRouting = pathname.includes('/playbooks/');

  // New path-based routing: Get playbook from route context
  const { playbook: playbookFromRoute } = usePlaybookRoute();

  // Legacy query param routing (for backward compatibility during migration)
  const searchParams = useSearchParams();
  const playbookIdFromUrl = searchParams?.get('playbook_id');
  const { playbooks } = usePlaybooks();

  // Note: playbookId logic kept for backward compatibility with legacy routes
  // In new slug-based routing, useFetchCapexProposals automatically gets playbookSlug from usePlaybookRoute()
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const playbookId = useMemo(() => {
    // New routing: use playbook from route context
    if (isNewRouting && playbookFromRoute) {
      return playbookFromRoute.id;
    }

    // Legacy routing: use query param or playbooks lookup
    if (playbookIdFromUrl) return playbookIdFromUrl;

    // Find CapEx playbook as fallback
    const capexPlaybook = playbooks.find((p: any) =>
      p.code === 'CAPEX' ||
      p.code === 'capex-iq' ||
      p.route_base === 'finance/capex'
    );
    return capexPlaybook?.id;
  }, [isNewRouting, playbookFromRoute, playbookIdFromUrl, playbooks]);

  // Fetch proposals with pagination, playbook filter, and search
  // Note: playbookSlug is automatically retrieved from usePlaybookRoute() inside useFetchCapexProposals
  const { data: proposalsResponse, isLoading } = useFetchCapexProposals({
    page: currentPage,
    page_size: pageSize,
    search: debouncedSearch
  });

  // Ensure proposals is always an array
  const items = proposalsResponse?.items;
  const proposals = Array.isArray(items) ? items : [];
  const totalPages = proposalsResponse?.total_pages ?? 1;
  const totalCount = proposalsResponse?.total ?? 0;

  // Filter proposals based on active filter
  const filteredProposals = useMemo(() => {
    if (!activeFilter) return proposals;
    
    switch (activeFilter) {
      case 'draft':
        return proposals.filter(p => p.status === ProposalStatus.DRAFT);
      case 'pending_approval':
        return proposals.filter(p => 
          p.status === ProposalStatus.PENDING_APPROVAL ||
          p.status === ProposalStatus.SUBMITTED
        );
      case 'approved':
        return proposals.filter(p => 
          p.status === ProposalStatus.APPROVED || p.is_approved
        );
      case 'rejected':
        return proposals.filter(p => p.status === ProposalStatus.REJECTED);
      case 'on_hold':
        return proposals.filter(p => p.status === ProposalStatus.ON_HOLD);
      case 'budgeted':
        return proposals.filter(p => p.is_budgeted || p.category === 'budgeted');
      case 'unbudgeted':
        return proposals.filter(p => !p.is_budgeted || p.category === 'unbudgeted');
      case 'high_priority':
        return proposals.filter(p => p.priority === 'high');
      case 'medium_priority':
        return proposals.filter(p => p.priority === 'medium');
      case 'low_priority':
        return proposals.filter(p => p.priority === 'low');
      default:
        return proposals;
    }
  }, [proposals, activeFilter]);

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

  // Memoize callback functions to prevent infinite re-renders
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);

  const handleFilterChange = useCallback((filter: string | null) => {
    setActiveFilter(filter);
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const value: ProposalIQContextType = useMemo(() => ({
    proposals: proposals,
    paginatedProposals: filteredProposals, // Use filtered proposals
    selectedProposal: iqState.selectedItem,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    isLoading: iqState.isLoading,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter: handleFilterChange,
    filteredProposals,
    fiscalYear,
    setFiscalYear,
    handleProposalClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange,
    handlePageSizeChange,
    setSelectedProposal: iqState.setSelectedItem,
  }), [
    proposals,
    filteredProposals,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    searchQuery,
    activeFilter,
    handleFilterChange,
    fiscalYear,
    handlePageChange,
    handlePageSizeChange,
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