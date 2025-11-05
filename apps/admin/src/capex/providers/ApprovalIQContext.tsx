'use client';

import { useApprovalList, useApprovalAction } from '@/src/features/capex/approvals/api/useApprovalsApi';
import { Approval, ApprovalAction, ApprovalActions } from '@/src/features/capex/approvals/model/types';
import { ProposalStatus } from '@/src/features/capex/proposals/model/types';
import { showErrorToast } from '@/src/shared/utils/error-handler';
import { useIqPanel } from '@synteraiq/design-system';
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { useIQContext } from '@/src/shared/hooks/useIQContext';
import { useDebounce } from '@/src/shared/hooks/useDebounce';

interface ApprovalIQContextType {
  approvals: Approval[];
  paginatedApprovals: Approval[];
  selectedApproval: Approval | null;
  totalCount: number;
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeFilter: string | null;
  setActiveFilter: (filter: string | null) => void;
  filteredApprovals: Approval[];
  showOnlyMyApprovals: boolean;
  setShowOnlyMyApprovals: (show: boolean) => void;
  handleApprovalClick: (approval: Approval) => void;
  handleApprovalAction: (approval: Approval, action: ApprovalAction) => void;
  handleDetailsTabClick: () => void;
  setSelectedApproval: (approval: Approval | null) => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { updateActiveView, viewProps } = useIqPanel();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [showOnlyMyApprovals, setShowOnlyMyApprovals] = useState(true); // Default to showing only my approvals

  // Debounce search query
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Fetch approvals - get more items for client-side filtering
  // Note: We fetch a large page size (100) for client-side filtering/infinite scroll
  const { data: approvalsResponse, isLoading: isLoadingFetch, refetch } = useApprovalList({
    page: 1,
    page_size: 100,
    search: debouncedSearch,
    my_approvals: showOnlyMyApprovals // Filter by current user's approvals
  });
  const { mutateAsync: executeApprovalAction, isPending: isSubmitting } = useApprovalAction();

  // Ensure approvals is always an array
  const items = approvalsResponse?.items;
  const approvals = Array.isArray(items) ? items : [];
  const totalCount = approvalsResponse?.total ?? 0;
  const isLoadingTotal = isLoadingFetch || isSubmitting;

  // Filter approvals based on active filter
  const filteredApprovals = useMemo(() => {
    if (!activeFilter) return approvals;
    
    switch (activeFilter) {
      case 'pending':
        return approvals.filter(a => {
          const status = a.status as string;
          return status === 'pending' || 
                 status === 'pending_approval' || 
                 a.status === ProposalStatus.PENDING_APPROVAL ||
                 a.status === ProposalStatus.SUBMITTED;
        });
      case 'approved':
        return approvals.filter(a => {
          const status = a.status as string;
          return status === 'approved' || 
                 a.status === ProposalStatus.APPROVED;
        });
      case 'rejected':
        return approvals.filter(a => {
          const status = a.status as string;
          return status === 'rejected' || 
                 a.status === ProposalStatus.REJECTED;
        });
      case 'on_hold':
        return approvals.filter(a => {
          const status = a.status as string;
          return status === 'on_hold' || 
                 status === 'onhold' || 
                 a.status === ProposalStatus.ON_HOLD;
        });
      case 'overdue':
        // Filter for overdue approvals (pending approvals with due date passed)
        return approvals.filter(a => {
          const status = a.status as string;
          const isPending = status === 'pending' || 
                          status === 'pending_approval' || 
                          a.status === ProposalStatus.PENDING_APPROVAL ||
                          a.status === ProposalStatus.SUBMITTED;
          if (!isPending) return false;
          
          // Check if due date has passed
          if (a.due_date) {
            return new Date(a.due_date) < new Date();
          }
          // Or check if it's been pending for more than 7 days
          if (a.created_at) {
            const daysPending = Math.floor(
              (new Date().getTime() - new Date(a.created_at).getTime()) / (1000 * 60 * 60 * 24)
            );
            return daysPending > 7;
          }
          return false;
        });
      case 'high_priority':
        return approvals.filter(a => a.priority === 'high');
      case 'medium_priority':
        return approvals.filter(a => a.priority === 'medium');
      case 'low_priority':
        return approvals.filter(a => a.priority === 'low');
      default:
        // Check if it's a department filter
        if (activeFilter.startsWith('dept_')) {
          const department = activeFilter.replace('dept_', '');
          return approvals.filter(a => a.department?.toLowerCase() === department.toLowerCase());
        }
        return approvals;
    }
  }, [approvals, activeFilter]);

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
  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleFilterChange = useCallback((filter: string | null) => {
    setActiveFilter(filter);
    // Don't reset page when filtering - keep current page if possible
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
    paginatedApprovals: filteredApprovals, // Use filtered approvals
    selectedApproval: iqState.selectedItem,
    totalCount,
    isLoading: iqState.isLoading,
    searchQuery,
    setSearchQuery: handleSearchChange,
    activeFilter,
    setActiveFilter: handleFilterChange,
    filteredApprovals,
    showOnlyMyApprovals,
    setShowOnlyMyApprovals,
    handleApprovalClick: iqState.handleItemClick,
    handleApprovalAction,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    setSelectedApproval: iqState.setSelectedItem,
  }), [
    approvals,
    filteredApprovals,
    iqState.selectedItem,
    iqState.isLoading,
    iqState.handleItemClick,
    iqState.handleDetailsTabClick,
    iqState.setSelectedItem,
    totalCount,
    searchQuery,
    handleSearchChange,
    activeFilter,
    handleFilterChange,
    showOnlyMyApprovals,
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