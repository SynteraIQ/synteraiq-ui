'use client';

import { useApprovalList } from '@/src/features/playbooks/capex/approvals/api/useApprovalsApi';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/playbooks/capex/approvals/model/types';
import { ProposalStatus } from '@/src/features/playbooks/capex/proposals/model/types';
import { useExecuteApprovalAction } from '@/src/features/playbooks/capex/approvals/hooks';
import { useIqPanel } from '@synteraiq/design-system';
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useIQContext } from '@/src/features/platform/common/hooks/useIQContext';
import { usePagination } from '@/src/features/platform/common/hooks/usePagination';
import { useSearchWithDebounce } from '@/src/features/platform/common/hooks/useSearchWithDebounce';
import { useParams } from 'next/navigation';

interface ApprovalIQContextType {
  approvals: Approval[];
  paginatedApprovals: Approval[];
  selectedApproval: Approval | null;
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  /** When true, list only approvals assigned to the current user (backend my_approvals). */
  myApprovalsOnly: boolean;
  setMyApprovalsOnly: (value: boolean) => void;
  handleApprovalClick: (approval: Approval) => void;
  handleApprovalAction: (approval: Approval, action: ApprovalAction) => void;
  handleDetailsTabClick: () => void;
  setSelectedApproval: (approval: Approval | null) => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { updateActiveView, viewProps } = useIqPanel();
  const params = useParams();

  // Use common pagination hook
  const pagination = usePagination({ initialPageSize: 10 });

  // Use common search hook with debounce
  const search = useSearchWithDebounce({
    debounceMs: 300,
    onSearchChange: () => pagination.resetToFirstPage(),
  });

  const [myApprovalsOnly, setMyApprovalsOnlyState] = useState(true);

  const setMyApprovalsOnly = useCallback((value: boolean) => {
    setMyApprovalsOnlyState(value);
    pagination.resetToFirstPage();
  }, [pagination.resetToFirstPage]);

  const { data: approvalsResponse, isLoading: isLoadingFetch, refetch } = useApprovalList({
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search: search.debouncedSearchQuery,
    my_approvals: myApprovalsOnly,
  });
  const { executeApprovalAction, isExecuting } = useExecuteApprovalAction();

  // Ensure approvals is always an array
  const items = approvalsResponse?.items;
  const approvals = Array.isArray(items) ? items : [];
  const totalCount = approvalsResponse?.total ?? 0;
  const isLoadingTotal = isLoadingFetch || isExecuting;

  // Use the reusable IQ context hook
  const iqState = useIQContext(approvals, isLoadingTotal, {
    defaultSidebarTab: 'workflow',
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

  const handleApprovalAction = useCallback(async (approval: Approval, action: ApprovalAction) => {
    // For reject and hold actions, show the reason form
    if (action === ApprovalActions.REJECT || action === ApprovalActions.HOLD || action === ApprovalActions.RELEASE) {
      updateActiveView('approval-reason', {
        action,
        approvalId: approval.id,
        workflow_run_id: approval.workflow_run_id,  // 🆕 Pass workflow info
        step_id: approval.step_id                    // 🆕 Pass step info
      });
      return
    }

    // For approve action, execute directly with standard format
    try {
      await executeApprovalAction({
        approvalId: approval.id,
        workflow_run_id: approval.workflow_run_id,
        step_id: approval.step_id,
        action,
        reason: (approval as any).comment || 'Approved',
        comment: (approval as any).comment || 'Approved via UI',
        approved_amount: (approval as any).approved_amount,
      });
      // Success toast is shown by useExecuteApprovalAction
    } catch (error: any) {
      console.error('Failed to execute approval action:', error);
    }
  }, [executeApprovalAction, updateActiveView]);

  // Handle proposalId in viewProps
  useEffect(() => {
    if (viewProps.proposalId && approvals.length > 0) {
      const approval = approvals.find(approval => approval.id === viewProps.proposalId);
      if (approval) {
        iqState.handleItemClick(approval);
      }
    }
  }, [viewProps.proposalId, approvals, iqState]);

  // Memoize the context value to prevent unnecessary re-renders
  const value: ApprovalIQContextType = useMemo(() => ({
    approvals: approvals,
    paginatedApprovals: approvals,
    selectedApproval: iqState.selectedItem,
    totalCount,
    currentPage: pagination.currentPage,
    totalPages: approvalsResponse?.total_pages || 1,
    pageSize: pagination.pageSize,
    isLoading: iqState.isLoading,
    searchQuery: search.searchQuery,
    setSearchQuery: search.setSearchQuery,
    myApprovalsOnly,
    setMyApprovalsOnly,
    handleApprovalClick: iqState.handleItemClick,
    handleApprovalAction,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    setSelectedApproval: iqState.setSelectedItem,
    handlePageChange: pagination.handlePageChange,
    handlePageSizeChange: pagination.handlePageSizeChange,
  }), [
    approvals,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    totalCount,
    pagination.currentPage,
    pagination.pageSize,
    pagination.handlePageChange,
    pagination.handlePageSizeChange,
    approvalsResponse?.total_pages,
    search.searchQuery,
    search.setSearchQuery,
    myApprovalsOnly,
    setMyApprovalsOnly,
    handleApprovalAction,
  ]);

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