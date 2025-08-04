'use client';

import { Button, StatusBadge, PriorityBadge, DataTable, Column } from '@synteraiq/design-system';
import { formatCurrency, scrollToElement, isMobile } from '@synteraiq/utils';
import { CheckCircle } from 'lucide-react';
import { Approval } from '../types';
import { useEffect, useState } from 'react';
import { getToken } from '../../../lib/api';
import { env } from '@/config/env';
import { toast } from 'sonner';
import Link from 'next/link';
import { ApprovalsFilters } from './ApprovalsFilters';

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
  // Internal state for when component manages its own data
  const [internalApprovals, setInternalApprovals] = useState<Approval[]>([]);
  const [internalSelectedApproval, setInternalSelectedApproval] = useState<Approval | null>(null);
  const [internalIsLoading, setInternalIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [internalCurrentPage, setInternalCurrentPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(10);
  const [internalTotalCount, setInternalTotalCount] = useState(0);
  const [internalTotalPages, setInternalTotalPages] = useState(0);

  // Use external props if provided, otherwise use internal state
  const approvals = externalApprovals || internalApprovals;
  const selectedApproval = externalSelectedApproval ?? internalSelectedApproval;
  const onSelectApproval = externalOnSelectApproval || setInternalSelectedApproval;
  const currentPage = externalCurrentPage || internalCurrentPage;
  const totalPages = externalTotalPages || internalTotalPages;  
  const pageSize = externalPageSize || internalPageSize;
  const totalCount = externalTotalCount || internalTotalCount;
  const onPageChange = externalOnPageChange || setInternalCurrentPage;
  const onPageSizeChange = externalOnPageSizeChange || setInternalPageSize;

  // Fetch approvals from API (only when managing own data)
  const fetchApprovals = async () => {
    if (externalApprovals) return; // Don't fetch if external data is provided
    
    try {
      setInternalIsLoading(true);
      const token = await getToken();
      
      if (!token) {
        toast.error('Authentication required');
        return;
      }

      const params = new URLSearchParams({
        page: internalCurrentPage.toString(),
        limit: internalPageSize.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(priorityFilter !== 'all' && { priority: priorityFilter })
      });

      const response = await fetch(`${env.API_URL}/approvals/requests?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch approvals');
      }

      const data = await response.json();
      setInternalApprovals(data || []);
      setInternalTotalCount(data.length);
      setInternalTotalPages(Math.ceil(data.length / internalPageSize));
    } catch (error) {
      console.error('Error fetching approvals:', error);
      toast.error('Failed to load approvals');
      setInternalApprovals([]);
    } finally {
      setInternalIsLoading(false);
    }
  };

  useEffect(() => {
    if (!externalApprovals) {
      fetchApprovals();
    }
  }, [internalCurrentPage, internalPageSize, searchTerm, statusFilter, priorityFilter, externalApprovals]);

  const filteredApprovals = approvals.filter(approval => {
    const matchesSearch = !searchTerm || 
      approval.proposal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      approval.requester_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || approval.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || approval.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });
  useEffect(() => {
    if (selectedApproval && isMobile()) {
      scrollToElement('.approval-details', {
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [selectedApproval]);

  // Show loading state when managing own data
  if (!externalApprovals && internalIsLoading) {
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
  if (!externalApprovals && filteredApprovals.length === 0 && !searchTerm && statusFilter === 'all' && priorityFilter === 'all') {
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
        <p className="font-semibold text-gray-900">{approval.proposal_name}</p>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (approval) => (
        <p className="font-semibold text-gray-900">{formatCurrency(approval.amount)}</p>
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
      key: 'priority',
      label: 'Priority',
      render: (approval) => (
        <PriorityBadge priority={approval.priority} />
      )
    },
    {
      key: 'due_date',
      label: 'Due Date',
      render: (approval) => (
        <p className="text-gray-700">
          {new Date(approval.due_date).toLocaleDateString()}
        </p>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Filters */}
      {showFilters && (
        <ApprovalsFilters
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          onSearchChange={setSearchTerm}
          onStatusFilterChange={setStatusFilter}
          onPriorityFilterChange={setPriorityFilter}
        />
      )}

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-sm border">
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
          actions={{
            render: (approval) => (
              <div className="flex gap-1">
                {approval.status === 'pending' && (
                  <>
                    <Button
                      variant="default"
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle approve action
                      }}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle reject action
                      }}
                    >
                      Reject
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSelectApproval(approval)}
                >
                  View
                </Button>
              </div>
            )
          }}
        />
      </div>
    </div>
  );
}