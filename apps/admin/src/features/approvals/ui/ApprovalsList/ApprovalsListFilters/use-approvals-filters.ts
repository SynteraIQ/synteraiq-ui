import { Approval } from '@/src/features/approvals/model/types';
import { ProposalStatus } from '@/src/features/proposals/model/types';
import { useState, useMemo, useEffect } from 'react';

export type ApprovalStatus = 'all' | 'draft' | 'pending' | 'submitted' | 'approved';
export type TimeRange = 'last7' | 'last30' | 'quarter' | 'all';

export interface ApprovalFilters {
  searchQuery: string;
  status: ApprovalStatus;
  department: string;
  timeRange: TimeRange;
}

export function useApprovalFilters(approvals: Approval[], onFilterApprovals: (filteredApprovals: Approval[]) => void) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRange>('all');

  // Extract unique departments from approvals
  const departments = useMemo(() => {
    return Array.from(new Set(approvals.map(a => a.department).filter(Boolean))).sort();
  }, [approvals]);

  // Filter approvals based on all criteria
  const filteredApprovals = useMemo(() => {
    return approvals.filter(a => {
      // Search filter
      const matchesSearch = !searchQuery ||
        a?.proposal_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.project_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a?.current_stage?.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter;

      // Department filter
      const matchesDepartment = departmentFilter === 'all' || a.department === departmentFilter;

      // Time range filter
      let matchesTimeRange = true;
      if (a.created_at && timeRangeFilter !== 'all') {
        const createdDate = new Date(a.created_at);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));

        switch (timeRangeFilter) {
          case 'last7':
            matchesTimeRange = daysDiff <= 7;
            break;
          case 'last30':
            matchesTimeRange = daysDiff <= 30;
            break;
          case 'quarter':
            matchesTimeRange = daysDiff <= 90;
            break;
        }
      }

      return matchesSearch && matchesStatus && matchesDepartment && matchesTimeRange;
    });
  }, [approvals, searchQuery, statusFilter, departmentFilter, timeRangeFilter]);

  useEffect(() => {
    onFilterApprovals(filteredApprovals);
  }, [filteredApprovals]);

  // Count approvals by status for summary
  const statusCounts = useMemo(() => {
    return {
      all: approvals.length,
      draft: approvals.filter(a => a.status === ProposalStatus.DRAFT).length,
      submitted: approvals.filter(a => a.status === ProposalStatus.SUBMITTED).length,
      pending: approvals.filter(a => a.status === ProposalStatus.PENDING_APPROVAL).length,
      approved: approvals.filter(a => a.status === ProposalStatus.APPROVED).length,
    };
  }, [approvals]);

  // Calculate total amount
  const totalAmount = useMemo(() => {
    return filteredApprovals.reduce((sum, a) => {
      const amount = parseFloat(a.amount.toString()) || 0;
      return sum + amount;
    }, 0);
  }, [filteredApprovals]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setDepartmentFilter('all');
    setTimeRangeFilter('last30');
  };

  return {
    // Filter states
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    departmentFilter,
    setDepartmentFilter,
    timeRangeFilter,
    setTimeRangeFilter,

    // Derived data
    departments,
    filteredApprovals,
    statusCounts,
    totalAmount,

    // Actions
    clearFilters,
  };
}