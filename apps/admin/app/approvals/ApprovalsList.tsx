'use client';

import { Button, Column, DataTable, StatusBadge } from "@synteraiq/design-system";
import { formatCurrency, formatDate, getDaysSince, isMobile, scrollToElement } from "@synteraiq/design-system";
import { Building2, Calendar, Check, CheckCircle, Eye, Pause, User, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useFetchApprovals } from '../../shared/fetch/useFetchApprovals';
import { Approval } from './types';
import { getDaysColorClasses } from './utils/styling';
import { ApprovalsFilters } from './ApprovalsFilters';
import { getToken } from '../../lib/api';
import { env } from '@/config/env';
import { toast } from 'sonner';

// Optional props for when used in other contexts
interface ApprovalsListProps {
  approvals?: Approval[];
  selectedApproval?: Approval | null;
  onSelectApproval?: (approval: Approval) => void;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  showFilters?: boolean;
}

export function ApprovalsList({ 
  approvals: externalApprovals, 
  selectedApproval: externalSelectedApproval, 
  onSelectApproval: externalOnSelectApproval, 
  currentPage: externalCurrentPage, 
  totalPages: externalTotalPages, 
  pageSize: externalPageSize, 
  totalCount: externalTotalCount,
  onPageChange: externalOnPageChange,
  onPageSizeChange: externalOnPageSizeChange,
  showFilters = true,
}: ApprovalsListProps = {}) {
  // Use React Query hook when managing own data
  const { data: fetchedApprovals = [], isLoading: isQueryLoading, refetch } = useFetchApprovals();
  
  // Internal state for when component manages its own data
  const [internalSelectedApproval, setInternalSelectedApproval] = useState<Approval | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('pending_approval');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [internalCurrentPage, setInternalCurrentPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(10);
  const [internalTotalCount, setInternalTotalCount] = useState(0);
  const [internalTotalPages, setInternalTotalPages] = useState(0);

  // Use external props if provided, otherwise use fetched data
  const approvals = externalApprovals || fetchedApprovals;
  const selectedApproval = externalSelectedApproval ?? internalSelectedApproval;
  const onSelectApproval = externalOnSelectApproval || setInternalSelectedApproval;
  const currentPage = externalCurrentPage || internalCurrentPage;
  const totalPages = externalTotalPages || internalTotalPages;  
  const pageSize = externalPageSize || internalPageSize;
  const totalCount = externalTotalCount || internalTotalCount;
  const onPageChange = externalOnPageChange || setInternalCurrentPage;
  const onPageSizeChange = externalOnPageSizeChange || setInternalPageSize;
  const isLoading = !externalApprovals && isQueryLoading;

  // Update pagination info when data changes
  useEffect(() => {
    if (!externalApprovals && fetchedApprovals) {
      setInternalTotalCount(fetchedApprovals.length);
      setInternalTotalPages(Math.ceil(fetchedApprovals.length / internalPageSize));
    }
  }, [fetchedApprovals, internalPageSize, externalApprovals]);

  const filteredApprovals = approvals.filter(approval => {
    const matchesSearch = !searchTerm || 
      approval.proposal_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.requester_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || approval.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  useEffect(() => {
    if (selectedApproval && isMobile()) {
      scrollToElement('.approval-details', {
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [selectedApproval]);

  // Action handlers
  const handleApprove = async (approval: Approval) => {
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/finance/capex/proposals/${approval.id}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          approval_notes: 'Approved from list view'
        }),
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} approved`);
        refetch();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to approve');
      }
    } catch (error: any) {
      console.error('Approve error:', error);
      toast.error(`Failed to approve proposal: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleReject = async (approval: Approval) => {
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/finance/capex/proposals/${approval.id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rejection_reason: 'Rejected from list view - requires review'
        }),
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} rejected`);
        refetch();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to reject');
      }
    } catch (error: any) {
      console.error('Reject error:', error);
      toast.error(`Failed to reject proposal: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleHold = async (approval: Approval) => {
    try {
      const token = await getToken();
      const response = await fetch(`${env.API_URL}/finance/capex/proposals/${approval.id}/hold`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          hold_reason: 'Put on hold from list view - needs additional information'
        }),
      });

      if (response.ok) {
        toast.success(`Proposal ${approval.proposal_name} put on hold`);
        refetch();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to put on hold');
      }
    } catch (error: any) {
      console.error('Hold error:', error);
      toast.error(`Failed to put proposal on hold: ${error?.message || 'Unknown error'}`);
    }
  };

  // Show loading state when managing own data
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading approvals...</p>
        </div>
      </div>
    );
  }

  // Show empty state when managing own data  
  if (!externalApprovals && filteredApprovals.length === 0 && !searchTerm && statusFilter === 'pending_approval') {
    return (
      <div className="bg-white rounded-xl shadow-lg border-0 p-8 sm:p-12 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-8 w-8 sm:h-10 sm:w-10 text-green-600" />
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">No approval requests yet</h3>
        <p className="text-gray-600 mb-6 sm:mb-8 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
          Approval requests will appear here when CapEx proposals are submitted for review. Get started by creating your first proposal.
        </p>
        <Link href="/capex-proposal">
          <Button className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-6 sm:px-8 py-2.5 sm:py-3 text-base sm:text-lg w-full sm:w-auto">
            Create CapEx Proposal
          </Button>
        </Link>
      </div>
    );
  }

  const columns: Column<Approval>[] = [
    {
      key: 'proposal_name',
      label: 'Proposal',
      render: (approval) => (
        <div className="space-y-1.5">
          <p className="font-semibold text-gray-900 text-sm">{approval.proposal_name}</p>
          <div className="flex items-center gap-4 text-xs text-gray-600">
            <span className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {approval.requester_name || 'N/A'}
            </span>
            <span className="flex items-center gap-1">
              <Building2 className="h-3 w-3" />
              {approval.department || 'N/A'}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDate(approval.created_at, { style: 'short' }) || 'N/A'}
            </span>
          </div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (approval) => (
        <div className="text-right">
          <p className="font-semibold text-gray-900 text-sm">{formatCurrency(approval.amount, { currency: '₹', showSymbol: true })}</p>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (approval) => (
        approval && <StatusBadge status={approval.status} />
      )
    },
    {
      key: 'days',
      label: 'Age',
      render: (approval) => {
        const daysSince = getDaysSince(approval.created_at);
        const colorClasses = getDaysColorClasses(daysSince);
        return (
          <div className="text-center">
            <p className={`font-semibold text-sm ${colorClasses}`}>
              {daysSince !== null ? `${daysSince}d` : '-'}
            </p>
          </div>
        );
      }
    }
    
  ];

  return (
    <div className="space-y-6">
      {/* Filters */}
      {showFilters && (
        <ApprovalsFilters
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          onSearchChange={setSearchTerm}
          onStatusFilterChange={setStatusFilter}
        />
      )}

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <DataTable
          data={filteredApprovals}
          columns={columns}
          selectedItem={selectedApproval}
          onSelectItem={onSelectApproval}
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          emptyMessage="No approvals found"
          getItemId={(approval) => approval.id}
          onRowClick={(approval) => onSelectApproval(approval)}
          actions={{
            render: (approval) => (
              <div className="flex justify-center gap-2 flex-wrap">
                {(approval.status === 'pending_approval' || approval.status === 'submitted' || approval.status === 'on_hold') && (
                  <>
                    <Button
                      variant="ghost"
                      title="Approve"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApprove(approval);
                      }}
                    >
                      <Check className="text-green-500 hover:text-green-600" />
                      
                    </Button>
                    <Button
                      variant="ghost"
                      title="Reject"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReject(approval);
                      }}
                    >
                      <X className="text-red-500 hover:text-red-600" />
                    </Button>
                    <Button
                      variant="ghost"
                      title="Hold"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleHold(approval);
                      }}
                    >
                      <Pause className="text-yellow-500 hover:text-yellow-600" />
                    </Button>
                  </>
                )}
                <Link href={`/approvals/${approval.id}`}>
                  <Button
                    title="View"
                    variant="ghost"
                    size="icon"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Eye className="text-blue-500 hover:text-blue-600" />
                  </Button>
                </Link>
              </div>
            )
          }}
        />
      </div>
    </div>
  );
}