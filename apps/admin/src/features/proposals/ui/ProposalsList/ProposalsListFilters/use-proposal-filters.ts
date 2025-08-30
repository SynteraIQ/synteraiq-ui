import { Proposal, ProposalStatus } from '@/src/features/proposals/model/types';
import { useEffect, useMemo, useState } from 'react';

export type TimeRange = 'last7' | 'last30' | 'quarter' | 'all';

export interface ProposalFilters {
  searchQuery: string;
  status: ProposalStatus;
  timeRange: TimeRange;
}

export function useProposalFilters(proposals: Proposal[], onFilterProposals: (filteredProposals: Proposal[]) => void) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | 'all'>('all');
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRange>('all');

  // Filter proposals based on all criteria
  const filteredProposals = useMemo(() => {
    return proposals.filter(p => {
      // Search filter
      const matchesSearch = !searchQuery ||
        p.proposal_no.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.submitter_name?.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;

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

      return matchesSearch && matchesStatus && matchesTimeRange;
    });
  }, [proposals, searchQuery, statusFilter, timeRangeFilter]);

  useEffect(() => {
    onFilterProposals(filteredProposals);
  }, [filteredProposals]);

  // Count proposals by status for summary
  const statusCounts = useMemo(() => {
    return {
      all: proposals.length,
      draft: proposals.filter(p => p.status === ProposalStatus.DRAFT).length,
      submitted: proposals.filter(p => p.status === ProposalStatus.SUBMITTED).length,
      pending: proposals.filter(p => p.status === ProposalStatus.PENDING_APPROVAL).length,
      approved: proposals.filter(p => p.status === ProposalStatus.APPROVED).length,
    };
  }, [proposals]);

  // Calculate total amount
  const totalAmount = useMemo(() => {
    return filteredProposals.reduce((sum, p) => {
      // Use amount field from API response, fallback to total_cost if needed
      const costValue = p.amount ?? p.total_cost;
      if (!costValue) return sum;
      
      // If it's already a number, use it directly
      if (typeof costValue === 'number') {
        return sum + costValue;
      }
      
      // If it's a string with currency symbols, parse it
      const amount = parseFloat(costValue.replace(/[₹L,Cr]/g, '')) || 0;
      return sum + amount;
    }, 0);
  }, [filteredProposals]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setTimeRangeFilter('last30');
  };

  return {
    // Filter states
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    timeRangeFilter,
    setTimeRangeFilter,

    // Derived data
    filteredProposals,
    statusCounts,
    totalAmount,

    // Actions
    clearFilters,
  };
}