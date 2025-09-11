'use client';

import { Proposal, ProposalStatus } from "@/src/features/proposals/model/types";
import { WithPermission } from "@/src/features/rbac/ui/WithPermission/WithPermission";
import { Badge, Button, cn, Column, DataTable, When, useChat } from "@synteraiq/design-system";
import { AlertCircle, Clock, Edit2, ExternalLink, Eye, Timer, MessageCircle } from 'lucide-react';
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { ProposalListFilter } from "./ProposalsListFilters/ProposalListFilter";
import { ProposalBadge } from "../ProposalBadge";
import { priorityColors } from "@/src/features/approvals/utils/colors";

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
    const proposalContext = `Tell me about proposal "${proposal.name}" (${proposal.proposal_no}). Status: ${proposal.status}, Budget: ${proposal.amount_display || proposal.budgetDisplay || 'N/A'}, Department: ${proposal.department_name || 'N/A'}`;
    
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
      const fallbackText = `Proposal: ${proposal.name}\nNo: ${proposal.proposal_no}\nStatus: ${proposal.status}\nBudget: ${proposal.amount_display || 'N/A'}`;
      navigator.clipboard.writeText(fallbackText);
      alert('Proposal context copied to clipboard. You can paste it in the chat.');
    }
  };

  const columns: Column<Proposal>[] = [
    {
      key: 'name',
      label: 'Proposal',
      render: (proposal) => (
        <div className="space-y-1">
          <p className="font-medium text-sm">{proposal.name}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {proposal.department_name && (
              <span>{proposal.department_name}</span>
            )}
            {proposal.submitted_by_name && (
              <>
                {proposal.department_name && <span className="text-muted-foreground/50">•</span>}
                <span>{proposal.submitted_by_name}</span>
              </>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Budget Requested',
      render: (proposal) => {
        return (
          <span className="font-semibold text-primary">
            {proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || '₹0'}
          </span>
        );
      }
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (proposal) => (
        <div className="space-y-1">
          <ProposalBadge proposal={proposal} />
          {proposal.workflow_stage && (
            <p className="text-xs text-muted-foreground">
              {proposal.workflow_stage}
            </p>
          )}
        </div>
      )
    },
    {
      key: 'submitted_at',
      label: 'Submitted',
      render: (proposal) => {
        if (proposal.submitted_at_display) {
          return <span className="text-xs">{proposal.submitted_at_display}</span>;
        }
        if (!proposal.submitted_at) {
          return <span className="text-xs text-muted-foreground">Draft</span>;
        }
        return <span className="text-xs">{proposal.submitted_at}</span>;
      }
    },
    {
      key: 'tat',
      label: 'TAT',
      render: (proposal: any) => {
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
      }
    }
  ];

  const renderActions = (proposal: Proposal) => (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          handleAskAboutProposal(proposal);
        }}
        title={`Ask about this proposal${proposal.attachment_count ? ` (${proposal.attachment_count} attachments)` : ''}`}
        className="text-primary hover:text-primary/80 relative"
      >
        <MessageCircle className="h-4 w-4" />
        {proposal.attachment_count && proposal.attachment_count > 0 && (
          <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[9px] rounded-full h-4 w-4 flex items-center justify-center font-semibold">
            {proposal.attachment_count}
          </span>
        )}
      </Button>
      <WithPermission
        module="proposal_management"
        action="read"
        context={{ owner_id: proposal.submitted_by || undefined, department: proposal.department }}
        denialMode="show-disabled"
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onSelectProposal(proposal);
          }}
          title="View proposal details"
        >
          <Eye className="h-4 w-4" />
        </Button>
      </WithPermission>
      <When condition={proposal.status === 'pending_approval' || proposal.status === 'on_hold'}>
        <Button
          size="sm"
          variant="ghost"
          title={`See it in approval's list`}
          onClick={(e) => {
            e.stopPropagation();
            handleNavigateToApproval(proposal.id);
          }}
          className="text-xs"
        >
          <ExternalLink className="h-4 w-4" />
        </Button>
      </When>
      <When condition={proposal.status === 'draft'}>
        <Button
          size="sm"
          variant="ghost"
          title={`Edit proposal`}
          onClick={(e) => {
            e.stopPropagation();
            handleNavigateToEditProposal(proposal.id);
          }}
          className="text-xs"
        >
          <Edit2 className="h-4 w-4" />
        </Button>
      </When>
    </>
  );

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
      <div className="block sm:hidden space-y-3">
        {filteredProposals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No proposals found
          </div>
        ) : (
          filteredProposals.map((proposal) => (
            <div
              key={proposal.id || `proposal-${proposal.proposal_no || 'unknown'}`}
              className={cn(
                "p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                selectedProposal?.id === proposal.id 
                  ? "border-primary bg-primary/5 shadow-sm" 
                  : "border-border bg-card hover:border-border/60"
              )}
              onClick={() => onSelectProposal(proposal)}
            >
              {/* Header: Name and Status */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm leading-tight mb-1 truncate">
                    {proposal.name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {proposal.department_name && (
                      <span>{proposal.department_name}</span>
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
              <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Budget</div>
                  <div className="font-semibold text-primary">
                    {proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || '₹0'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Submitted</div>
                  <div className="text-sm">
                    {proposal.submitted_at_display ? (
                      <span className="text-xs">{proposal.submitted_at_display}</span>
                    ) : !proposal.submitted_at ? (
                      <span className="text-xs text-muted-foreground">Draft</span>
                    ) : (
                      <span className="text-xs">{proposal.submitted_at}</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">TAT</div>
                  <div>{renderTAT(proposal)}</div>
                </div>
                {proposal.workflow_stage && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Stage</div>
                    <div className="text-xs">{proposal.workflow_stage}</div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-1 pt-2 border-t">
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
          actions={{
            render: renderActions
          }}
        />
      </div>
    </>
  );
}