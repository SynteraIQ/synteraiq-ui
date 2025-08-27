'use client';

import { Proposal } from "@/src/features/proposals/model/types";
import { Button, Column, DataTable, formatCurrency, StatusBadge, formatDate } from "@synteraiq/design-system";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Eye } from 'lucide-react';
import { ProposalListFilter } from "./ProposalsListFilters/ProposalListFilter";
import { useState } from "react";

interface ProposalsListProps {
  proposals: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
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

  const [filteredProposals, setFilteredProposals] = useState(proposals);

  const onFilterProposals = (filteredProposals: Proposal[]) => {
    setFilteredProposals(filteredProposals);
  };

  const columns: Column<Proposal>[] = [
    {
      key: 'proposal_id',
      label: 'Proposal No.',
      render: (proposal) => proposal.proposal_no
    },
    {
      key: 'name',
      label: 'Name',
      render: (proposal) => proposal.name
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
      render: (proposal) => formatCurrency(proposal.budget_base)
    },
    {
      key: 'submitted_at',
      label: 'Submitted At',
      render: (proposal) => {
        if (!proposal.submitted_at) {
          return <span className="text-xs text-muted-foreground">Not submitted</span>;
        }
        return <span className="text-xs">{formatDate(proposal.submitted_at, { style: 'short' })}</span>;
      }
    }
  ];

  return (
    <>
      <ProposalListFilter proposals={proposals} onFilterProposals={onFilterProposals} />
      <DataTable
        data={filteredProposals}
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
    </>
  );
}