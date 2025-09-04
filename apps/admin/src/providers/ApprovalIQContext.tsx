'use client';

import { useApprovalList, useApprovalAction } from '@/src/features/approvals/api/useApprovalsApi';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/approvals/model/types';
import { ProposalStatus } from '@/src/features/proposals/model/types';
import { showErrorToast } from '@/src/utils/error-handler';
import { useIqPanel } from '@synteraiq/design-system';
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { useIQContext } from '@/src/hooks/useIQContext';
import { useDebounce } from '@/src/hooks/useDebounce';

interface ApprovalIQContextType {
  approvals: Approval[];
  paginatedApprovals: Approval[];
  selectedApproval: Approval | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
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
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Debounce search query
  const debouncedSearch = useDebounce(searchQuery, 300);
  
  // Fetch approvals with pagination and search
  const { data: approvalsResponse, isLoading: isLoadingFetch, refetch } = useApprovalList({
    page: currentPage,
    page_size: pageSize,
    search: debouncedSearch
  });
  const { mutateAsync: executeApprovalAction, isPending: isSubmitting } = useApprovalAction();

  const approvals = approvalsResponse?.items ?? [];  // Access items from response
  const totalPages = approvalsResponse?.total_pages ?? 1;
  const totalCount = approvalsResponse?.total ?? 0;
  const isLoadingTotal = isLoadingFetch || isSubmitting;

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

  // Memoize callback functions to prevent infinite re-renders
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when searching
  }, []);

  const handleApprovalAction = useCallback(async (approval: Approval, action: ApprovalAction) => {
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
    paginatedApprovals: approvals, // Already paginated from backend
    selectedApproval: iqState.selectedItem,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    isLoading: iqState.isLoading,
    searchQuery,
    setSearchQuery: handleSearchChange,
    handleApprovalClick: iqState.handleItemClick,
    handleApprovalAction,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    handlePageChange,
    handlePageSizeChange,
    setSelectedApproval: iqState.setSelectedItem,
  }), [
    approvals,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    currentPage,
    totalPages,
    pageSize,
    totalCount,
    searchQuery,
    handleSearchChange,
    handleApprovalAction,
    handlePageChange,
    handlePageSizeChange,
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