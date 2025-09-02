'use client';

import { useApprovalList, useApprovalAction } from '@/src/features/approvals/api/useApprovalsApi';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/approvals/model/types';
import { ProposalStatus } from '@/src/features/proposals/model/types';
import { showErrorToast } from '@/src/utils/error-handler';
import { useIqPanel } from '@synteraiq/design-system';
import React, { createContext, useContext, useEffect } from 'react';
import { toast } from 'sonner';
import { useIQContext } from '@/src/hooks/useIQContext';

interface ApprovalIQContextType {
  approvals: Approval[];
  paginatedApprovals: Approval[];
  selectedApproval: Approval | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;
  handleApprovalClick: (approval: Approval) => void;
  handleApprovalAction: (approval: Approval, action: ApprovalAction) => void;
  handleDetailsTabClick: () => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  setSelectedApproval: (approval: Approval | null) => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { updateActiveView, viewProps } = useIqPanel();
  const { data: approvalsResponse, isLoading: isLoadingFetch } = useApprovalList();
  const { mutateAsync: executeApprovalAction, isPending: isSubmitting } = useApprovalAction();

  console.log('ApprovalIQContext - approvalsResponse:', approvalsResponse);
  const approvals = approvalsResponse?.items || [];  // Access items from response
  console.log('ApprovalIQContext - extracted approvals:', approvals);
  const isLoadingTotal = isLoadingFetch || isSubmitting;

  // Use the reusable IQ context hook with pagination
  const iqState = useIQContext(approvals, isLoadingTotal, {
    defaultSidebarTab: 'workflow',
    paginationOptions: {
      initialPageSize: 5,
      persistState: true,
      storageKey: 'approval-iq-pagination'
    },
    onItemSelect: (approval) => {
      // Open workflow tab for pending approval status, otherwise open details
      if (approval.status === ProposalStatus.PENDING_APPROVAL || 
          approval.status === ProposalStatus.SUBMITTED || 
          approval.status === ProposalStatus.ON_HOLD ||
          (approval.status as string) === 'pending' ||
          (approval.status as string) === 'pending_approval' ||
          (approval.status as string) === 'onhold' ||
          (approval.status as string) === 'on_hold') {
        return 'workflow';
      }
      return 'details';
    }
  });

  const handleApprovalAction = async (approval: Approval, action: ApprovalAction) => {
    // For reject and hold actions, show the reason form
    if (action === ApprovalActions.REJECT || action === ApprovalActions.HOLD || action === ApprovalActions.RELEASE) {
      updateActiveView('approval-reason', {
        action,
        approvalId: approval.id
      });
      return
    }

    // For approve action, execute directly with standard format
    try {
      await executeApprovalAction({
        approvalId: approval.id,
        action,
        reason: 'Approved',
        usernote: 'Approved via UI'
      });
      toast.success('Approval action executed successfully');
    } catch (error: any) {
      console.error('Approval action error:', error);
      showErrorToast(error);
    }
  };

  // Handle proposalId in viewProps
  useEffect(() => {
    if (viewProps.proposalId && approvals.length > 0) {
      const approval = approvals.find(approval => approval.id === viewProps.proposalId);
      if (approval) {
        iqState.handleItemClick(approval);
      }
    }
  }, [viewProps.proposalId, approvals, iqState]);

  // Map the generic state to our specific type
  const value: ApprovalIQContextType = {
    approvals: iqState.items,
    paginatedApprovals: iqState.paginatedItems || [],
    selectedApproval: iqState.selectedItem,
    currentPage: iqState.currentPage || 1,
    totalPages: iqState.totalPages || 1,
    pageSize: iqState.pageSize || 5,
    totalCount: iqState.totalCount || 0,
    isLoading: iqState.isLoading,
    handleApprovalClick: iqState.handleItemClick,
    handleApprovalAction,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange: iqState.handlePageChange || (() => {}),
    handlePageSizeChange: iqState.handlePageSizeChange || (() => {}),
    setSelectedApproval: iqState.setSelectedItem,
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