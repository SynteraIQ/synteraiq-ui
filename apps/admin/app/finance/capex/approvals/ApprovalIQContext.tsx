'use client';

import React, { createContext, useContext, useState } from 'react';
import { useIqPanel } from '@synteraiq/design-system';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/approvals/model/types';
import { useFetchApprovals } from '@/src/features/approvals/api/useFetchApprovals';
import { useMutateExecuteApprovalAction } from '@/src/features/approvals/api/useMutateExecuteApprovalAction';
import { toast } from 'sonner';

interface ApprovalIQContextType {
  approvals: Approval[];
  selectedApproval: Approval | null;
  isLoading: boolean;
  handleApprovalClick: (approval: Approval) => void;
  handleApprovalAction: (approval: Approval, action: ApprovalAction) => void;
  selectFirstApproval: () => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { setActiveSidebarTabById, updateActiveView } = useIqPanel();
  const { data: approvalsResponse, isPending: isLoadingFetch } = useFetchApprovals();
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const { mutateAsync: executeApprovalAction, isPending: isSubmitting } = useMutateExecuteApprovalAction();

  const isLoading = isLoadingFetch || isSubmitting;


  const approvals = approvalsResponse || [];  // Changed from approvals to items

  const handleApprovalClick = (approval: Approval) => {
    setSelectedApproval(approval);
    setActiveSidebarTabById("details");
  };

  const handleApprovalAction = async (approval: Approval, action: ApprovalAction) => {
    if (action !== ApprovalActions.APPROVE) {
      updateActiveView('approval-reason', {
        action,
        approvalId: approval.id
      });
      return
    }

    try {
      await executeApprovalAction({
        id: approval.id,
        action,
      });
      toast.success('Approval action executed successfully');
    } catch (error) {
      console.error(error);
      toast.error((error as Error)?.message || 'Failed to approve');
    }
  };

  const selectFirstApproval = () => {

    if (approvals.length > 0 && !selectedApproval) {
      setSelectedApproval(approvals[0]);
    }
  };

  const value: ApprovalIQContextType = {
    approvals,
    selectedApproval,
    handleApprovalClick,
    handleApprovalAction,
    isLoading,
    selectFirstApproval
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