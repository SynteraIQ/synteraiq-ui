import { Proposal } from '@/src/features/proposals/model/types';
import { useState, useMemo, useEffect } from 'react';

export type ProposalStatus = 'all' | 'draft' | 'pending' | 'submitted' | 'approved';
export type TimeRange = 'last7' | 'last30' | 'quarter' | 'all';

export interface ProposalFilters {
  searchQuery: string;
  status: ProposalStatus;
  department: string;
  timeRange: TimeRange;
}

export function useProposalFilters(proposals: Proposal[], onFilterProposals: (filteredProposals: Proposal[]) => void) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProposalStatus>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRange>('all');

  // Extract unique departments from proposals
  const departments = useMemo(() => {
    return Array.from(new Set(proposals.map(p => p.department_name).filter(Boolean))).sort();
  }, [proposals]);

  // Filter proposals based on all criteria
  const filteredProposals = useMemo(() => {
    return proposals.filter(p => {
      // Search filter
      const matchesSearch = !searchQuery ||
        p.proposal_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.department_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.submitter_name?.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;

      // Department filter
      const matchesDepartment = departmentFilter === 'all' || p.department_name === departmentFilter;

      // Time range filter
      let matchesTimeRange = true;
      if (p.submitted_at && timeRangeFilter !== 'all') {
        const submittedDate = new Date(p.submitted_at);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - submittedDate.getTime()) / (1000 * 60 * 60 * 24));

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
  }, [proposals, searchQuery, statusFilter, departmentFilter, timeRangeFilter]);

  useEffect(() => {
    onFilterProposals(filteredProposals);
  }, [filteredProposals]);

  // Count proposals by status for summary
  const statusCounts = useMemo(() => {
    return {
      all: proposals.length,
      draft: proposals.filter(p => p.status === 'draft').length,
      submitted: proposals.filter(p => p.status === 'submitted').length,
      pending: proposals.filter(p => p.status === 'pending').length,
      approved: proposals.filter(p => p.status === 'approved').length,
    };
  }, [proposals]);

  // Calculate total amount
  const totalAmount = useMemo(() => {
    return filteredProposals.reduce((sum, p) => {
      const amount = parseFloat(p.total_cost.replace(/[₹L,Cr]/g, '')) || 0;
      return sum + amount;
    }, 0);
  }, [filteredProposals]);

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
    filteredProposals,
    statusCounts,
    totalAmount,

    // Actions
    clearFilters,
  };
}