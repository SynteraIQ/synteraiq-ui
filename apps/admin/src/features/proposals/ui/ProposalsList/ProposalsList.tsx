'use client';

import { Proposal, ProposalStatus } from "@/src/features/proposals/model/types";
import { Button, cn, Column, DataTable, useChat, When, linearTokens } from "@synteraiq/design-system";
import { AlertCircle, Clock, Edit2, FileSignature, MessageCircle, Timer } from 'lucide-react';
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { ProposalBadge } from "../ProposalBadge";
import { ProposalListFilter } from "./ProposalsListFilters/ProposalListFilter";

interface ProposalsListProps {
  proposals: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  currentPage?: number;
  totalPages?: number;
  page_size?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (page_size: number) => void;
  isLoading?: boolean;
  actions?: (proposal: Proposal) => React.ReactNode;
  onAskAboutProposal?: (proposal: Proposal) => void;
}

export function ProposalsList({
  proposals,
  selectedProposal,
  onSelectProposal,
  currentPage,
  totalPages,
  page_size,
  totalCount,
  onPageChange,
  onPageSizeChange,
  actions,
  onAskAboutProposal
}: ProposalsListProps) {

  const [filteredProposals, setFilteredProposals] = useState(proposals);
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [localStatusFilter, setLocalStatusFilter] = useState('all');
  const router = useRouter();
  const { sendMessage, setIsOpen, setIsFloating } = useChat();

  // Local filtering of already loaded proposals (UI logic, not business logic)
  React.useEffect(() => {
    let filtered = proposals;

    // Apply local search filter
    if (localSearchQuery) {
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
        p.proposal_no?.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
        p.submitter_name?.toLowerCase().includes(localSearchQuery.toLowerCase()) ||
        p.department_name?.toLowerCase().includes(localSearchQuery.toLowerCase())
      );
    }

    // Apply local status filter
    if (localStatusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === localStatusFilter);
    }

    setFilteredProposals(filtered);
  }, [proposals, localSearchQuery, localStatusFilter]);

  // Check for duplicate IDs in proposals
  React.useEffect(() => {
    const ids = filteredProposals.map(p => p.id);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    if (duplicates.length > 0) {
      console.warn('Duplicate proposal IDs found:', duplicates);
    }
  }, [filteredProposals]);

  const handleSearchChange = (query: string) => {
    setLocalSearchQuery(query);
    // TODO: Optionally also trigger backend search for server-side filtering
  };

  const handleStatusChange = (status: string) => {
    setLocalStatusFilter(status);
    // TODO: Optionally also trigger backend filter for server-side filtering
  };

  const handleTimeRangeChange = (range: string) => {
    // TODO: Implement backend time range filter API call
    console.log('Filter by time range:', range);
  };

  const handleNavigateToApproval = (proposalId: string) => {
    router.push(`/finance/capex/approvals?view=list-approvals&proposalId=${proposalId}`);
  };

  const handleNavigateToEditProposal = (proposalId: string) => {
    router.push(`/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}`);
  };

  const handleAskAboutProposal = async (proposal: Proposal) => {
    // If parent provided a handler, use it
    if (onAskAboutProposal) {
      onAskAboutProposal(proposal);
      return;
    }

    // Otherwise, use the internal chat handler
    const proposalContext = `Tell me about proposal "${proposal.name}" (${proposal.proposal_no}). Status: ${proposal.status_display || proposal.status}, Budget: ${proposal.amount_display || proposal.budgetDisplay || 'N/A'}, Department: ${proposal.department_name || 'N/A'}`;

    try {
      // Open the chat panel and ensure it's not floating for better visibility
      setIsOpen(true);
      setIsFloating(false);

      // Wait a bit for the panel to open, then send the message
      setTimeout(() => {
        sendMessage(proposalContext);
      }, 100);
    } catch (error) {
      console.error('Error opening chat:', error);
      // Fallback: copy to clipboard
      const fallbackText = `Proposal: ${proposal.name}\nNo: ${proposal.proposal_no}\nStatus: ${proposal.status_display || proposal.status}\nBudget: ${proposal.amount_display || 'N/A'}`;
      navigator.clipboard.writeText(fallbackText);
      alert('Proposal context copied to clipboard. You can paste it in the chat.');
    }
  };

  const columns: Column<Proposal>[] = [
    {
      key: 'name',
      label: 'Proposal',
      width: linearTokens.table.widths.primary,
      render: (proposal) => (
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{proposal.name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>
            {proposal.proposal_no || 'No ID'} • {proposal.department_name || 'No Dept'}
          </p>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      width: linearTokens.table.widths.secondary,
      render: (proposal) => (
        <span className="text-sm font-medium text-foreground">
          {proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || '₹0'}
        </span>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      width: linearTokens.table.widths.small,
      render: (proposal) => (
        <ProposalBadge proposal={proposal} />
      )
    },
    {
      key: 'submitter',
      label: 'Requested By',
      width: linearTokens.table.widths.secondary,
      render: (proposal) => (
        <span className={linearTokens.table.column.text.primary}>
          {proposal.submitted_by_name || proposal.submitter_name || '—'}
        </span>
      )
    },
    {
      key: 'actions',
      label: '',
      width: '160px', // Wider for prominent action buttons
      className: 'text-right',
      render: (proposal) => renderActions(proposal)
    }
  ];

  const renderActions = (proposal: Proposal) => {
    // Determine action color based on status
    const getActionColor = () => {
      if (proposal.status === ProposalStatus.PENDING_APPROVAL || proposal.status === ProposalStatus.SUBMITTED) {
        return linearTokens.table.prominentActions.colors.urgent;
      }
      if (proposal.status === ProposalStatus.DRAFT) {
        return linearTokens.table.prominentActions.colors.draft;
      }
      if (proposal.status === ProposalStatus.APPROVED) {
        return linearTokens.table.prominentActions.colors.approved;
      }
      return linearTokens.table.prominentActions.colors.info;
    };

    // Determine primary action based on status
    const getPrimaryAction = () => {
      if (proposal.status === ProposalStatus.PENDING_APPROVAL || proposal.status === ProposalStatus.SUBMITTED) {
        return (
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleNavigateToApproval(proposal.id);
            }}
            title="Review approval"
            className={`${linearTokens.table.prominentActions.primary.base} ${getActionColor()}`}
          >
            <FileSignature className={linearTokens.table.prominentActions.primary.icon} />
            Review
          </Button>
        );
      }
      if (proposal.status === ProposalStatus.DRAFT) {
        return (
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleNavigateToEditProposal(proposal.id);
            }}
            title="Edit proposal"
            className={`${linearTokens.table.prominentActions.primary.base} ${getActionColor()}`}
          >
            <Edit2 className={linearTokens.table.prominentActions.primary.icon} />
            Edit
          </Button>
        );
      }
      return null;
    };

    return (
      <div className={linearTokens.table.actions.containerVisible}>
        {/* Ask button - always visible */}
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleAskAboutProposal(proposal);
          }}
          title="Ask about this proposal"
          className={linearTokens.table.actions.button}
        >
          <MessageCircle className={linearTokens.table.actions.icon} />
        </Button>
        {/* Primary action - contextual, always visible */}
        {getPrimaryAction()}
      </div>
    );
  };

  const renderTAT = (proposal: any) => {
    // Only show TAT for submitted/in-progress proposals
    if (!proposal.submitted_at || proposal.status === 'draft') {
      return <span className="text-xs text-muted-foreground">—</span>;
    }

    // Use backend-provided tat_display field
    if (!proposal.tat_display) {
      return (
        <div className="text-xs text-muted-foreground">
          —
        </div>
      );
    }

    const isCompleted = proposal.status === 'approved' || proposal.status === 'rejected';

    // Parse the TAT display to determine status color
    const tatValue = proposal.tat_display;
    let tatDays = 0;

    // Extract days from format like "2d 5h" or "5h" or "30m"
    const dayMatch = tatValue.match(/(\d+)d/);
    const hourMatch = tatValue.match(/(\d+)h/);
    if (dayMatch) {
      tatDays = parseInt(dayMatch[1]);
    } else if (hourMatch) {
      tatDays = parseInt(hourMatch[1]) / 24;
    }

    // Determine status based on days
    const getStatusColor = () => {
      if (tatDays <= 5) return 'text-green-600 dark:text-green-400';
      if (tatDays <= 10) return 'text-amber-600 dark:text-amber-400';
      return 'text-red-600 dark:text-red-400';
    };

    const getStatusIcon = () => {
      if (tatDays <= 5) return <Clock className="h-3 w-3" />;
      if (tatDays <= 10) return <AlertCircle className="h-3 w-3" />;
      return <Timer className="h-3 w-3" />;
    };

    return (
      <div className="flex items-center gap-1.5">
        <div className={cn('flex items-center gap-1', getStatusColor())}>
          {getStatusIcon()}
          <span className="text-xs font-medium">
            {proposal.tat_display}
          </span>
        </div>
        {isCompleted && (
          <span className="text-xs text-muted-foreground">
            (Final)
          </span>
        )}
      </div>
    );
  };

  return (
    <>
      <ProposalListFilter
        onSearchChange={handleSearchChange}
      />

      {/* Mobile: Cards View */}
      <div className="block sm:hidden space-y-4">
        {filteredProposals.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <div className="text-4xl mb-4">📋</div>
            <div className="text-lg font-medium">No proposals found</div>
            <div className="text-sm">Try adjusting your search or filters</div>
          </div>
        ) : (
          filteredProposals.map((proposal) => (
            <div
              key={proposal.id || `proposal-${proposal.proposal_no || 'unknown'}`}
              className={cn(
                "p-5 border rounded-xl cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] bg-gradient-to-br from-card to-card/80 backdrop-blur-sm",
                selectedProposal?.id === proposal.id
                  ? "border-primary/50 bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg"
                  : "border-border/30 hover:border-primary/40 hover:bg-gradient-to-br hover:from-primary/5 hover:to-primary/10"
              )}
              onClick={() => onSelectProposal(proposal)}
            >
              {/* Header: Name and Status */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-base leading-tight mb-2 text-foreground">
                    {proposal.name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {proposal.department_name && (
                      <span className="font-medium">{proposal.department_name}</span>
                    )}
                    {proposal.submitted_by_name && (
                      <>
                        {proposal.department_name && <span className="text-muted-foreground/50">•</span>}
                        <span>{proposal.submitted_by_name}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <ProposalBadge proposal={proposal} />
                </div>
              </div>

              {/* Content Grid */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 rounded-lg bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Budget</div>
                  <div className="font-bold text-lg text-primary">
                    {proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || '₹0'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-gradient-to-br from-muted/20 to-muted/10 border border-border/30">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Submitted</div>
                  <div className="text-sm font-semibold">
                    {proposal.submitted_at_display ? (
                      <span>{proposal.submitted_at_display}</span>
                    ) : !proposal.submitted_at ? (
                      <span className="text-muted-foreground">Draft</span>
                    ) : (
                      <span>{proposal.submitted_at}</span>
                    )}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-gradient-to-br from-muted/20 to-muted/10 border border-border/30">
                  <div className="text-sm font-medium text-muted-foreground mb-1">TAT</div>
                  <div className="text-sm font-semibold">{renderTAT(proposal)}</div>
                </div>
                {proposal.workflow_stage && (
                  <div className="p-3 rounded-lg bg-gradient-to-br from-muted/20 to-muted/10 border border-border/30">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Stage</div>
                    <div className="text-sm font-semibold">{proposal.workflow_stage}</div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/30">
                {renderActions(proposal)}
              </div>
            </div>
          ))
        )}

        {/* Mobile Pagination */}
        {totalPages && totalPages > 1 && (
          <div className="flex items-center justify-between pt-4">
            <div className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => onPageChange?.(currentPage! - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => onPageChange?.(currentPage! + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop: Table View */}
      <div className="hidden sm:block">
        <div className="rounded-xl border border-border/30 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm shadow-lg overflow-hidden">
          <DataTable
            data={filteredProposals}
            columns={columns}
            selectedItem={selectedProposal}
            onSelectItem={onSelectProposal}
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={page_size}
            totalCount={totalCount}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            emptyMessage="No proposals found"
            getItemId={(proposal) => {
              if (!proposal.id) {
                console.warn('Proposal without ID found:', proposal);
                return `proposal-${proposal.proposal_no || 'unknown'}`;
              }
              return proposal.id;
            }}
          />
        </div>
      </div>
    </>
  );
}