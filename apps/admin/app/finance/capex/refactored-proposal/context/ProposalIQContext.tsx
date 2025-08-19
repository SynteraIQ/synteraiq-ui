'use client';

import React, { createContext, useContext, useState } from 'react';
import { GetProposalsItem } from '@/types/capex/get-capex';
import { useFetchCapexProposals } from '@/src/features/proposals/api/useFetchCapexProposals';
import { useIqPanel } from '@synteraiq/design-system';

interface ProposalIQContextType {
  proposals: GetProposalsItem[];
  selectedProposal: GetProposalsItem | null;
  handleProposalClick: (proposal: GetProposalsItem) => void;
}

const ProposalIQContext = createContext<ProposalIQContextType | undefined>(undefined);

interface ProposalIQProviderProps {
  children: React.ReactNode;
}

export function ProposalIQProvider({ children }: ProposalIQProviderProps) {
  const { setActiveSidebarTabById } = useIqPanel();
  const { data: proposalsResponse } = useFetchCapexProposals();
  const [selectedProposal, setSelectedProposal] = useState<GetProposalsItem | null>(null);

  const proposals = proposalsResponse?.items || [];  // Changed from proposals to items

  const handleProposalClick = (proposal: GetProposalsItem) => {
    setSelectedProposal(proposal);
    setActiveSidebarTabById("details");
  };

  const value: ProposalIQContextType = {
    proposals,
    selectedProposal,
    handleProposalClick,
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