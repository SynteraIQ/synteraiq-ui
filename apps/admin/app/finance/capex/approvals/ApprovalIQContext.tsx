'use client';

import { useFetchApprovals } from '@/src/features/approvals/api/useFetchApprovals';
import { useMutateExecuteApprovalAction } from '@/src/features/approvals/api/useMutateExecuteApprovalAction';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/approvals/model/types';
import { ProposalStatus } from '@/src/features/proposals/model/types';
import { useIqPanel } from '@synteraiq/design-system';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ApprovalIQContextType {
  approvals: Approval[];
  selectedApproval: Approval | null;
  isLoading: boolean;
  handleApprovalClick: (approval: Approval) => void;
  handleApprovalAction: (approval: Approval, action: ApprovalAction) => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { setActiveSidebarTabById, updateActiveView, viewProps, sidebarTabs } = useIqPanel();
  const { data: approvalsResponse, isPending: isLoadingFetch } = useFetchApprovals();
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const { mutateAsync: executeApprovalAction, isPending: isSubmitting } = useMutateExecuteApprovalAction();

  const isLoading = isLoadingFetch || isSubmitting;


  const approvals = approvalsResponse || [];  // Changed from approvals to items


  const handleApprovalClick = (approval: Approval) => {
    setSelectedApproval(approval);
    // Open workflow tab for pending approval status, otherwise open details
    if (approval.status === ProposalStatus.PENDING_APPROVAL || approval.status === ProposalStatus.SUBMITTED || approval.status === ProposalStatus.ON_HOLD) {
      setActiveSidebarTabById("workflow");
    } else {
      setActiveSidebarTabById("details");
    }
  };

  const handleApprovalAction = async (approval: Approval, action: ApprovalAction) => {
    // For reject and hold actions, show the reason form
    if (action === ApprovalActions.REJECT || action === ApprovalActions.HOLD || action === ApprovalActions.RELEASE) {
      updateActiveView('approval-reason', {
        action,
        approvalId: approval.id
      });
      return
    }

    // For approve action, execute directly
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

  const selectApproval = (approval: Approval) => {
    console.log('viewProps', viewProps)

    setSelectedApproval(approval);
    // Open workflow tab for pending approval status, otherwise open details
    if ((approval.status as string) === 'pending' || (approval.status as string) === 'pending_approval' || approval.status === 'submitted' || (approval.status as string) === 'onhold' || approval.status === 'on_hold') {
      setActiveSidebarTabById("workflow");
    } else {
      setActiveSidebarTabById("details");
    }

  };

  const updateSelectedApproval = () => {
    if (!approvals.length) {
      return
    }

    // if proposalId is provided, select that approval
    if (viewProps.proposalId) {
      const approval = approvals.find(approval => approval.id === viewProps.proposalId);
      if (approval) {
        selectApproval(approval);
        return
      }
    }

    // if has no selected approval yet and no param, select first approval
    if (approvals.length && !selectedApproval) {
      selectApproval(approvals[0]);
      return
    }

    // if selected approval is in the list and the list has changed, update selected approval to reflect the changes
    const updatedApproval = approvals.find(approval => approval.id === selectedApproval?.id);
    if (updatedApproval) {
      setSelectedApproval(updatedApproval);
    }
  };

  // update selected approval when approvals list is reloaded
  useEffect(() => {
    updateSelectedApproval();

    // sidebarTabs needs to be in the reference, otherwise the default tab will be selected
  }, [approvals, viewProps.proposalId, sidebarTabs]);

  const value: ApprovalIQContextType = {
    approvals,
    selectedApproval,
    handleApprovalClick,
    handleApprovalAction,
    isLoading,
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