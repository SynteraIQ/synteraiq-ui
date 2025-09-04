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

export function useApprovalFilters(approvals: Approval[]) {
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRange>('all');

  // Extract unique departments from approvals
  const departments = useMemo(() => {
    return Array.from(new Set(approvals.map(a => a.department).filter(Boolean))).sort();
  }, [approvals]);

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

  const clearFilters = () => {
    setStatusFilter('all');
    setDepartmentFilter('all');
    setTimeRangeFilter('last30');
  };

  return {
    // Filter states
    statusFilter,
    setStatusFilter,
    departmentFilter,
    setDepartmentFilter,
    timeRangeFilter,
    setTimeRangeFilter,

    // Derived data
    departments,
    statusCounts,

    // Actions
    clearFilters,
  };
}