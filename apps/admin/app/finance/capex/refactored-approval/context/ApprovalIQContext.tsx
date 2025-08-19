'use client';

import React, { createContext, useContext, useState } from 'react';
import { GetProposalsItem } from '@/types/capex/get-capex';
import { useFetchCapexProposals } from '@/src/features/proposals/api/useFetchCapexProposals';
import { useIqPanel } from '@synteraiq/design-system';
import { useFetchApprovals } from '@/src/features/approvals/api/useFetchApprovals';
import { Approval } from '@/app/approvals/types';

interface ApprovalIQContextType {
  approvals: Approval[];
  filteredApprovals: Approval[];
  selectedApproval: Approval | null;
  handleApprovalClick: (approval: Approval) => void;
  setFilteredApprovals: (approvals: Approval[]) => void;
  setSelectedApproval: (approval: Approval) => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { setActiveSidebarTabById } = useIqPanel()
    ;
  const { data: approvalsResponse } = useFetchApprovals();

  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const [filteredApprovals, setFilteredApprovals] = useState<Approval[]>(approvalsResponse || []);

  const approvals = approvalsResponse || [];

  const handleApprovalClick = (approval: Approval) => {
    setSelectedApproval(approval);
    setActiveSidebarTabById("details");
  };

  const value: ApprovalIQContextType = {
    approvals,
    filteredApprovals,
    selectedApproval,
    handleApprovalClick,
    setFilteredApprovals,
    setSelectedApproval,

  };

  return (
    <ApprovalIQContext.Provider value={value}>
      {children}
    </ApprovalIQContext.Provider>
  );
}

export function useApprovalIQ() {
  const context = useContext(ApprovalIQContext);

  if (context === undefined) {
    throw new Error('useApprovalIQ must be used within a ApprovalIQProvider');
  }

  return context;
}