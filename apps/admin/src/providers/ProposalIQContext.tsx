'use client';

import React, { createContext, useContext } from 'react';
import { useFetchCapexProposals } from '@/src/features/proposals/api/useFetchCapexProposals';
import { Proposal, ProposalStatus } from '@/src/features/proposals/model/types';
import { useIQContext } from '@/src/hooks/useIQContext';

interface ProposalIQContextType {
  proposals: Proposal[];
  paginatedProposals: Proposal[];
  selectedProposal: Proposal | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;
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
  const { data: proposalsResponse, isLoading } = useFetchCapexProposals();
  const proposals = proposalsResponse?.items || [];  // Changed from proposals to items

  // Use the reusable IQ context hook with pagination
  const iqState = useIQContext(proposals, isLoading || false, {
    defaultSidebarTab: 'workflow',
    paginationOptions: {
      initialPageSize: 5,
      persistState: true,
      storageKey: 'proposal-iq-pagination'
    },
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

  // Map the generic state to our specific type
  const value: ProposalIQContextType = {
    proposals: iqState.items,
    paginatedProposals: iqState.paginatedItems || [],
    selectedProposal: iqState.selectedItem,
    currentPage: iqState.currentPage || 1,
    totalPages: iqState.totalPages || 1,
    pageSize: iqState.pageSize || 5,
    totalCount: iqState.totalCount || 0,
    isLoading: iqState.isLoading,
    handleProposalClick: iqState.handleItemClick,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange: iqState.handlePageChange || (() => {}),
    handlePageSizeChange: iqState.handlePageSizeChange || (() => {}),
    setSelectedProposal: iqState.setSelectedItem,
  };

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