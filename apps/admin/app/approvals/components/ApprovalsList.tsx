'use client';

import { Button, StatusBadge, PriorityBadge, DataTable, Column } from '@synteraiq/design-system';
import { formatCurrency, scrollToElement, isMobile } from '@synteraiq/utils';
import { Eye } from 'lucide-react';
import { Approval } from '../types';
import { useEffect } from 'react';

interface ApprovalsListProps {
  approvals: Approval[];
  selectedApproval: Approval | null;
  onSelectApproval: (approval: Approval) => void;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ApprovalsList({ 
  approvals, 
  selectedApproval, 
  onSelectApproval, 
  currentPage, 
  totalPages, 
  pageSize, 
  totalCount,
  onPageChange,
  onPageSizeChange
}: ApprovalsListProps) {
  useEffect(() => {
    if (selectedApproval && isMobile()) {
      scrollToElement('.approval-details', {
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [selectedApproval]);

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
        <StatusBadge status={approval.status} />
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
    <DataTable
      data={approvals}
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
  );
}