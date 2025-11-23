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
import { useFetchProposalMetadata } from '@/src/features/playbooks/capex/proposals/api/useFetchProposalMetadata';
import { useFetchDepartments } from '@/src/features/platform/departments/api/useFetchDepartments';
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
  activeFilter: string | null;
  setActiveFilter: (filter: string | null) => void;
  filteredApprovals: Approval[];
  showOnlyMyApprovals: boolean;
  setShowOnlyMyApprovals: (show: boolean) => void;
  handleApprovalClick: (approval: Approval) => void;
  handleApprovalAction: (approval: Approval, action: ApprovalAction) => void;
  handleDetailsTabClick: () => void;
  setSelectedApproval: (approval: Approval | null) => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (pageSize: number) => void;
  // Filter state for IQFilterBar
  filterValues: Record<string, string>;
  handleFilterChange: (key: string, value: string) => void;
}

const ApprovalIQContext = createContext<ApprovalIQContextType | undefined>(undefined);

interface ApprovalIQProviderProps {
  children: React.ReactNode;
}

export function ApprovalIQProvider({ children }: ApprovalIQProviderProps) {
  const { updateActiveView, viewProps } = useIqPanel();
  const params = useParams();
  const playbookSlug = (params?.playbookSlug as string) || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  // Use common pagination hook
  const pagination = usePagination({ initialPageSize: 10 });

  // Use common search hook with debounce
  const search = useSearchWithDebounce({
    debounceMs: 300,
    onSearchChange: () => pagination.resetToFirstPage(),
  });

  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [showOnlyMyApprovals, setShowOnlyMyApprovalsState] = useState(true); // Default to showing only my approvals

  // Filter state (keys must match useMetadataFilters: departments, statuses, priorities, categories, cross_util_types)
  const [filterValues, setFilterValues] = useState<Record<string, string>>({
    departments: 'all',
    statuses: 'all',
    priorities: 'all',
    categories: 'all',
    cross_util_types: 'all',
  });

  // Fetch metadata for filter options (reuse proposal metadata since approvals are filtered proposals)
  const { data: metadata } = useFetchProposalMetadata({
    playbookSlug,
    workspaceSlug,
  });

  // Fetch departments to map names to IDs
  const { data: departmentsResponse } = useFetchDepartments({ page_size: 100 });
  const departments = departmentsResponse?.items || [];

  // Reset to page 1 when filters or showOnlyMyApprovals changes
  React.useEffect(() => {
    pagination.resetToFirstPage();
  }, [filterValues, showOnlyMyApprovals]);

  // Map filter values to API parameters
  // Department: convert name to ID using departments API
  const departmentId = useMemo(() => {
    if (filterValues.departments === 'all' || !departments.length) {
      return undefined;
    }
    // Find department by name
    const dept = departments.find((d: any) => {
      const name = d.name || (d as any).department_name;
      return name === filterValues.departments;
    });
    return dept?.id || undefined;
  }, [filterValues.departments, departments]);

  // Extract API filter values (exclude 'all' values)
  const apiFilters = useMemo(() => {
    const status = filterValues.statuses !== 'all' ? filterValues.statuses : undefined;
    const priority = filterValues.priorities !== 'all' ? filterValues.priorities : undefined;
    const category = filterValues.categories !== 'all' ? filterValues.categories : undefined;
    const cross_util_type = filterValues.cross_util_types !== 'all' ? filterValues.cross_util_types : undefined;
    const department_id = departmentId || undefined;
    
    return {
      status,
      priority,
      category,
      cross_util_type,
      department_id,
    };
  }, [filterValues.statuses, filterValues.priorities, filterValues.categories, filterValues.cross_util_types, departmentId]);

  // Fetch approvals with all filters and pagination (backend-driven)
  const { data: approvalsResponse, isLoading: isLoadingFetch, refetch } = useApprovalList({
    page: pagination.currentPage,
    page_size: pagination.pageSize,
    search: search.debouncedSearchQuery,
    my_approvals: showOnlyMyApprovals,
    status: apiFilters.status,
    priority: apiFilters.priority,
    category: apiFilters.category,
    cross_util_type: apiFilters.cross_util_type,
    department_id: apiFilters.department_id,
  });
  const { executeApprovalAction, isExecuting } = useExecuteApprovalAction();

  // Ensure approvals is always an array - all filtering is backend-driven
  const items = approvalsResponse?.items;
  const approvals = Array.isArray(items) ? items : [];
  const totalCount = approvalsResponse?.total ?? 0;
  const isLoadingTotal = isLoadingFetch || isExecuting;

  // All filtering is backend-driven now, so filteredApprovals = approvals
  const filteredApprovals = approvals;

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

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilterValues(prev => ({ ...prev, [key]: value }));
    // pagination reset handled by useEffect
  }, []);

  const handleActiveFilterChange = useCallback((filter: string | null) => {
    setActiveFilter(filter);
    // Don't reset page when filtering - keep current page if possible
  }, []);

  const setShowOnlyMyApprovals = useCallback((show: boolean) => {
    setShowOnlyMyApprovalsState(show);
    // pagination reset handled by useEffect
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
    paginatedApprovals: filteredApprovals, // Use filtered approvals
    selectedApproval: iqState.selectedItem,
    totalCount,
    currentPage: pagination.currentPage,
    totalPages: approvalsResponse?.total_pages || 1,
    pageSize: pagination.pageSize,
    isLoading: iqState.isLoading,
    searchQuery: search.searchQuery,
    setSearchQuery: search.setSearchQuery,
    activeFilter,
    setActiveFilter: handleActiveFilterChange,
    filteredApprovals,
    showOnlyMyApprovals,
    setShowOnlyMyApprovals,
    handleApprovalClick: iqState.handleItemClick,
    handleApprovalAction,
    handleDetailsTabClick: iqState.handleDetailsTabClick,
    setSelectedApproval: iqState.setSelectedItem,
    handlePageChange: pagination.handlePageChange,
    handlePageSizeChange: pagination.handlePageSizeChange,
    // Filter state for IQFilterBar
    filterValues,
    handleFilterChange,
  }), [
    approvals,
    filteredApprovals,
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
    activeFilter,
    handleActiveFilterChange,
    showOnlyMyApprovals,
    setShowOnlyMyApprovals,
    handleApprovalAction,
    filterValues,
    handleFilterChange,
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