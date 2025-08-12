'use client';

import { Button, StatusBadge, DataTable, Column } from "@synteraiq/design-system";
import { formatCurrency, scrollToElement, isMobile } from "@synteraiq/design-system";
import { Eye } from 'lucide-react';
import { GetProposalsItem } from '@/types/capex/get-capex';
import { useEffect } from 'react';
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";

interface ProposalsListProps {
  proposals: GetProposalsItem[];
  selectedProposal: GetProposalsItem | null;
  onSelectProposal: (proposal: GetProposalsItem) => void;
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
  useEffect(() => {
    if (selectedProposal && isMobile()) {
      // Scroll to the proposal details section
      scrollToElement('.proposal-details', {
        behavior: 'smooth',
        block: 'start'
      });
    }
  }, [selectedProposal]);

  const columns: Column<GetProposalsItem>[] = [
    {
      key: 'proposal_id',
      label: 'Proposal No.',
      render: (proposal) => (
        <p className="font-semibold text-gray-900">{proposal.proposal_no}</p>
      )
    },
    {
      key: 'project_name',
      label: 'Project Name',
      render: (proposal) => (
        <p className="font-medium text-gray-900">{proposal.name}</p>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      
      render: (proposal) => (
        <StatusBadge status={proposal.status as Status} />
      )
    },
    {
      key: 'amount',
      label: 'Budget',
      
      render: (proposal) => (
        <p className="font-semibold text-gray-900">{formatCurrency(proposal.budget_base)}</p>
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