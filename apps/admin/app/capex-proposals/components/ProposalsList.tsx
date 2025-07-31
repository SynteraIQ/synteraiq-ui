'use client';

import { Button, StatusBadge, DataTable, Column } from '@synteraiq/design-system';
import { formatCurrency } from '@synteraiq/utils';
import { Eye } from 'lucide-react';
import { Proposal } from '../types';

interface ProposalsListProps {
  proposals: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function ProposalsList({ 
  proposals, 
  selectedProposal, 
  onSelectProposal, 
  currentPage, 
  totalPages, 
  pageSize, 
  totalCount,
  onPageChange,
  onPageSizeChange
}: ProposalsListProps) {
  const columns: Column<Proposal>[] = [
    {
      key: 'proposal_id',
      label: 'Proposal No.',
      render: (proposal) => (
        <p className="font-semibold text-gray-900">{proposal.proposal_id}</p>
      )
    },
    {
      key: 'project_name',
      label: 'Project Name',
      render: (proposal) => (
        <p className="font-medium text-gray-900">{proposal.project_name}</p>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      
      render: (proposal) => (
        <StatusBadge status={proposal.approval_status} />
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      
      render: (proposal) => (
        <p className="font-semibold text-gray-900">{formatCurrency(proposal.amount)}</p>
      )
    }
  ];

  return (
    <DataTable
      data={proposals}
      columns={columns}
      selectedItem={selectedProposal}
      onSelectItem={onSelectProposal}
      currentPage={currentPage}
      totalPages={totalPages}
      pageSize={pageSize}
      totalCount={totalCount}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      emptyMessage="No proposals found"
      getItemId={(proposal) => proposal.id}
      actions={{
        render: (proposal) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSelectProposal(proposal)}
          >
            <Eye className="h-4 w-4" />
          </Button>
        )
      }}
    />
  );
}