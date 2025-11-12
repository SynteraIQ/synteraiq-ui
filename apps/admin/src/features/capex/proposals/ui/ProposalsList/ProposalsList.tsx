'use client';

import { Proposal, ProposalStatus } from "@/src/features/capex/proposals/model/types";
import { Button, useChat, linearTokens, LinearTableColumn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@synteraiq/design-system";
import { Edit2, FileSignature, MessageCircle, Info, FileText, MoreVertical, Trash2 } from 'lucide-react';
import { useRouter, useParams } from "next/navigation";
import React, { useState } from "react";
import { ProposalBadge } from "../ProposalBadge";
import { toast } from "sonner";
import { useMutateDeleteProposal } from "../../api/useMutateDeleteProposal";

interface ProposalsListProps {
  proposals?: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  isLoading?: boolean;
  actions?: (proposal: Proposal) => React.ReactNode;
  onAskAboutProposal?: (proposal: Proposal) => void;
  onEditProposal?: (proposalId: string) => void;
  additionalActions?: React.ReactNode;
}

export function ProposalsList({
  proposals = [],
  selectedProposal,
  onSelectProposal,
  actions,
  onAskAboutProposal,
  onEditProposal,
  additionalActions
}: ProposalsListProps) {

  const router = useRouter();
  const params = useParams();
  const { sendMessage, setIsOpen, setIsFloating } = useChat();
  const deleteMutation = useMutateDeleteProposal();

  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string;

  // Ensure proposals is always an array
  const safeProposals = Array.isArray(proposals) ? proposals : [];

  // Infinite scroll state (Linear-style)
  const [itemsToShow, setItemsToShow] = useState<number>(50);

  // Infinite scroll
  const displayedProposals = React.useMemo(() => {
    return safeProposals.slice(0, itemsToShow);
  }, [safeProposals, itemsToShow]);

  const hasMore = displayedProposals.length < safeProposals.length;
  const totalCount = safeProposals.length;

  const handleNavigateToApproval = (proposalId: string) => {
    // Navigate to approvals page within playbook context
    router.push(`/${slug}/playbooks/${playbookSlug || 'capex'}/approvals`);
  };

  const handleDeleteProposal = async (proposalId: string, proposalName: string) => {
    if (!confirm(`Are you sure you want to delete "${proposalName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteMutation.mutateAsync({ proposalId });
      toast.success('Proposal deleted successfully');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      toast.error('Failed to delete proposal', {
        description: errorMessage
      });
    }
  };

  const handleNavigateToEditProposal = (proposalId: string) => {
    // Use IQ Panel system if callback provided (preferred method)
    if (onEditProposal) {
      onEditProposal(proposalId);
      return;
    }

    // Fallback: Navigate within playbook context using URL params
    if (slug && playbookSlug) {
      const url = `/${slug}/playbooks/${playbookSlug}/proposals?view=edit-proposal&proposalId=${proposalId}`;
      router.push(url);
    } else {
      // Fallback for non-playbook context
      const searchParams = new URLSearchParams(window.location.search);
      const playbookId = searchParams.get('playbook_id');
      const url = playbookId
        ? `/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}&playbook_id=${playbookId}`
        : `/finance/capex/proposals?view=edit-proposal&proposalId=${proposalId}`;
      router.push(url);
    }
  };

  const handleAskAboutProposal = async (proposal: Proposal) => {
    if (onAskAboutProposal) {
      onAskAboutProposal(proposal);
      return;
    }

    const proposalContext = `Tell me about proposal "${proposal.name}" (${proposal.proposal_no}). Status: ${proposal.status_display || proposal.status}, Budget: ${proposal.amount_display || proposal.budgetDisplay || 'N/A'}, Department: ${proposal.department_name || 'N/A'}`;

    try {
      setIsOpen(true);
      setIsFloating(false);
      setTimeout(() => sendMessage(proposalContext), 100);
    } catch (error) {
      const fallbackText = `Proposal: ${proposal.name}\nNo: ${proposal.proposal_no}\nStatus: ${proposal.status_display || proposal.status}\nBudget: ${proposal.amount_display || 'N/A'}`;
      navigator.clipboard.writeText(fallbackText);
      alert('Proposal context copied to clipboard.');
    }
  };
  
  // Format status for display
  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const columns: LinearTableColumn<Proposal>[] = [
    {
      key: 'name',
      label: 'Proposal',
      render: (proposal: Proposal) => (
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
      render: (proposal: Proposal) => (
        <span className="text-sm font-medium text-foreground">
          {proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || '₹0'}
        </span>
      )
    },
    {
      key: 'budget_available',
      label: 'Available',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.budget_available_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_allocated',
      label: 'Allocated',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.budget_allocated_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_reserved',
      label: 'Reserved',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.budget_reserved_display || '—'}
        </span>
      )
    },
    {
      key: 'cross_util_type',
      label: 'Type',
      render: (proposal: Proposal) => {
        const type = proposal.cross_util_type;
        if (!type || type === 'none') {
          return <span className="text-xs text-muted-foreground">Regular</span>;
        }
        return (
          <span className="text-xs text-foreground">
            {type === 'internal' ? 'Cross-Util (Internal)' : 'Cross-Util (External)'}
          </span>
        );
      }
    },
    {
      key: 'submitter',
      label: 'Requested By',
      render: (proposal: Proposal) => (
        <span className={linearTokens.table.column.text.primary}>
          {proposal.submitted_by_name || proposal.submitter_name || '—'}
        </span>
      )
    },
    {
      key: 'approval_status',
      label: 'Status',
      render: (proposal: Proposal) => (
        <ProposalBadge proposal={proposal} />
      )
    },
    {
      key: 'actions',
      label: '',
      className: 'text-right',
      render: (proposal: Proposal) => renderActions(proposal)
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
        {/* Three-dot menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => e.stopPropagation()}
              title="More actions"
              className={linearTokens.table.actions.button}
            >
              <MoreVertical className={linearTokens.table.actions.icon} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteProposal(proposal.id, proposal.name);
              }}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Top Filter Bar (Linear-style) */}
      {additionalActions && (
        <div className="flex items-center justify-end gap-1.5">
          {additionalActions}
        </div>
      )}

      {/* Proposals Table (Linear-style infinite scroll) */}
      {safeProposals.length === 0 ? (
        <div className="p-16 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <h3 className={`${linearTokens.text.body.primary} mb-2`}>
            No proposals yet
          </h3>
          <p className={linearTokens.text.body.secondary}>
            Create your first proposal to get started
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Table */}
          <div className="border border-border/40 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/30 border-b border-border/40">
                <tr>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Proposal</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Amount</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Available</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Allocated</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Reserved</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Type</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Requested By</th>
                  <th className="text-left px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-right px-0 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedProposals.map((proposal) => (
                  <tr 
                    key={proposal.id || `proposal-${proposal.proposal_no || 'unknown'}`}
                    onClick={() => onSelectProposal(proposal)}
                    className={`border-b border-border/20 hover:bg-muted/30 cursor-pointer transition-colors ${
                      selectedProposal?.id === proposal.id ? 'bg-muted/50' : ''
                    }`}
                  >
                    {/* Proposal Name */}
                    <td className="px-0 py-2">
                      {columns[0]?.render?.(proposal)}
                    </td>

                    {/* Amount */}
                    <td className="px-0 py-2">
                      {columns[1]?.render?.(proposal)}
                    </td>

                    {/* Available */}
                    <td className="px-0 py-2">
                      {columns[2]?.render?.(proposal)}
                    </td>

                    {/* Allocated */}
                    <td className="px-0 py-2">
                      {columns[3]?.render?.(proposal)}
                    </td>

                    {/* Reserved */}
                    <td className="px-0 py-2">
                      {columns[4]?.render?.(proposal)}
                    </td>

                    {/* Type */}
                    <td className="px-0 py-2">
                      {columns[5]?.render?.(proposal)}
                    </td>

                    {/* Requested By */}
                    <td className="px-0 py-2">
                      {columns[6]?.render?.(proposal)}
                    </td>

                    {/* Status */}
                    <td className="px-0 py-2">
                      {columns[7]?.render?.(proposal)}
                    </td>

                    {/* Actions */}
                    <td className="px-0 py-2 text-right">
                      {columns[8]?.render?.(proposal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Load More Button (Linear-style) */}
          {hasMore && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={() => setItemsToShow(prev => prev + 50)}
                className="h-9 text-sm"
              >
                Load more ({safeProposals.length - displayedProposals.length} remaining)
              </Button>
            </div>
          )}
          
          {/* Summary */}
          <div className="flex justify-center">
            <span className={linearTokens.text.body.small}>
              Showing {displayedProposals.length} of {totalCount} proposals
            </span>
          </div>
        </div>
      )}
    </div>
  );
}