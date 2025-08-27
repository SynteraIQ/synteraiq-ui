'use client';

import { Proposal } from "@/src/features/proposals/model/types";
import { Button, Column, DataTable, formatCurrency, StatusBadge, formatDate, Badge, cn } from "@synteraiq/design-system";
import { Status } from "@synteraiq/design-system/components/StatusBadge/StatusBadge";
import { Eye, User, Building2 } from 'lucide-react';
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
      key: 'name',
      label: 'Proposal Name',
      render: (proposal) => (
        <div className="space-y-1">
          <p className="font-medium text-sm">{proposal.name}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {proposal.department && (
              <>
                <Building2 className="h-3 w-3" />
                <span>{proposal.department}</span>
              </>
            )}
            {proposal.requester_name && (
              <>
                {proposal.department && <span className="text-muted-foreground/50">•</span>}
                <User className="h-3 w-3" />
                <span>{proposal.requester_name}</span>
              </>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Budget Requested',
      render: (proposal) => (
        <span className="font-semibold text-primary">
          {formatCurrency(proposal.budget_requested || proposal.budget_base)}
        </span>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (proposal) => (
        <div className="space-y-1">
          <StatusBadge status={proposal.status as Status} />
          {proposal.workflow_stage && (
            <p className="text-xs text-muted-foreground">
              {proposal.workflow_stage}
            </p>
          )}
        </div>
      )
    },
    {
      key: 'progress',
      label: 'Progress',
      render: (proposal: any) => {
        const current = proposal.current_step || 0;
        const total = proposal.total_steps || 0;
        const progress = total > 0 ? Math.round((current / total) * 100) : 0;
        
        if (!proposal.workflow_run_id || proposal.status === 'draft') {
          return <span className="text-xs text-muted-foreground">Not started</span>;
        }
        
        return (
          <div className="w-24">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Step {current}/{total}</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (proposal: any) => {
        const priorityColors: Record<string, string> = {
          high: 'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400',
          medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400',
          low: 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400'
        };
        
        return (
          <Badge 
            className={cn(
              'text-xs font-medium',
              priorityColors[proposal.priority] || priorityColors.medium
            )}
          >
            {proposal.priority_display || proposal.priority || 'Medium'}
          </Badge>
        );
      }
    },
    {
      key: 'submitted_at',
      label: 'Submitted',
      render: (proposal) => {
        if (!proposal.submitted_at) {
          return <span className="text-xs text-muted-foreground">Draft</span>;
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