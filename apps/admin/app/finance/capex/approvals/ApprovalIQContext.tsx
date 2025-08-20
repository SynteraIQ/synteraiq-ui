'use client';

import React, { createContext, useContext, useState } from 'react';
import { useIqPanel } from '@synteraiq/design-system';
import { Approval } from '@/src/features/approvals/model/types';
import { useFetchApprovals } from '@/src/features/approvals/api/useFetchApprovals';

interface ApprovalIQContextType {
  approvals: Approval[];
  selectedApproval: Approval | null;
  handleApprovalClick: (approval: Approval) => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { setActiveSidebarTabById } = useIqPanel();
  const { data: approvalsResponse } = useFetchApprovals();
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);

  const approvals = approvalsResponse || [];  // Changed from approvals to items

  const handleApprovalClick = (approval: Approval) => {
    setSelectedApproval(approval);
    setActiveSidebarTabById("details");
  };

  const value: ApprovalIQContextType = {
    approvals,
    selectedApproval,
    handleApprovalClick,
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