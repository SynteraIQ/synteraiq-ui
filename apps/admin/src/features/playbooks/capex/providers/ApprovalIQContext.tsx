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
import { toast } from 'sonner';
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
  showOnlyMyApprovals: boolean;
  setShowOnlyMyApprovals: (show: boolean) => void;
  activeFilter: string | null;
  setActiveFilter: (filter: string | null) => void;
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

  const [showOnlyMyApprovals, setShowOnlyMyApprovalsState] = useState(true); // Default to showing only my approvals
  const [activeFilter, setActiveFilterState] = useState<string | null>(null);

  // Reset to page 1 when showOnlyMyApprovals changes
  React.useEffect(() => {
    pagination.resetToFirstPage();
  }, [showOnlyMyApprovals]);

  // Fetch approvals with search and pagination (backend-driven)
  const { data: approvalsResponse, isLoading: isLoadingFetch, refetch } = useApprovalList({
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search: search.debouncedSearchQuery,
    my_approvals: showOnlyMyApprovals,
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

  const setShowOnlyMyApprovals = useCallback((show: boolean) => {
    setShowOnlyMyApprovalsState(show);
    // pagination reset handled by useEffect
  }, []);

  const setActiveFilter = useCallback((filter: string | null) => {
    setActiveFilterState(filter);
  }, []);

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
        workflow_run_id: approval.workflow_run_id,  // 🆕 For Temporal signal
        step_id: approval.step_id,                  // 🆕 For Temporal signal
        action,
        reason: 'Approved',
        comment: 'Approved via UI'
      });
      toast.success('Approval action executed successfully');
    } catch (error: any) {
      toast.error('Failed to execute approval action');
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
    showOnlyMyApprovals,
    setShowOnlyMyApprovals,
    activeFilter,
    setActiveFilter,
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
    showOnlyMyApprovals,
    setShowOnlyMyApprovals,
    activeFilter,
    setActiveFilter,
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