'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useFetchCapexProposals } from '@/src/features/proposals/api/useFetchCapexProposals';
import { useIqPanel } from '@synteraiq/design-system';
import { Proposal } from '@/src/features/proposals/model/types';

interface ProposalIQContextType {
  proposals: Proposal[];
  selectedProposal: Proposal | null;
  handleProposalClick: (proposal: Proposal) => void;
  setSelectedProposal: (proposal: Proposal | null) => void;
}

const ProposalIQContext = createContext<ProposalIQContextType | undefined>(undefined);

interface ProposalIQProviderProps {
  children: React.ReactNode;
}

export function ProposalIQProvider({ children }: ProposalIQProviderProps) {
  const { setActiveSidebarTabById } = useIqPanel();
  const { data: proposalsResponse } = useFetchCapexProposals();
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);

  const proposals = proposalsResponse?.items || [];  // Changed from proposals to items

  const handleProposalClick = (proposal: Proposal) => {
    setSelectedProposal(proposal);
    // Open workflow tab for pending approval status, otherwise open details
    setActiveSidebarTabById("workflow");
  };

  const updateSelectedProposal = () => {
    if (!proposals.length) {
      return
    }

    // if no selected proposal, select first proposal
    if (proposals.length && !selectedProposal) {
      handleProposalClick(proposals[0]);
      return
    }

    // if selected proposal is in the list and the list has changed, update selected proposal to reflect the changes
    const updatedProposal = proposals.find(proposal => proposal.id === selectedProposal?.id);
    if (updatedProposal) {
      setSelectedProposal(updatedProposal);
      handleProposalClick(updatedProposal);
    }
  };

  // update selected proposal when proposals list is reloaded
  useEffect(() => {
    updateSelectedProposal();
  }, [proposals]);

  const value: ProposalIQContextType = {
    proposals,
    selectedProposal,
    handleProposalClick,
    setSelectedProposal,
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