'use client';

import { Proposal, ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { Button, useChat, linearTokens, LinearTable, LinearTableColumn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@synteraiq/design-system";
import { Edit2, Eye, FileSignature, FileText, MoreVertical, Paperclip, Trash2 } from 'lucide-react';
import { useRouter, useParams } from "next/navigation";
import React, { useState, useMemo, useCallback } from "react";
import { ProposalBadge } from "../ProposalBadge";
import { toast } from "sonner";
import { useMutateDeleteProposal } from "../../api/useMutateDeleteProposal";
import { useCurrencySymbol } from '@/src/features/platform/account/hooks/useAccountSettings';
import { AttachmentIconDropdown } from "../AttachmentIconDropdown/AttachmentIconDropdown";
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';
import { useProposalIQ } from '@/src/features/playbooks/capex/providers/ProposalIQContext';

interface ProposalsListProps {
  proposals?: Proposal[];
  selectedProposal: Proposal | null;
  onSelectProposal: (proposal: Proposal) => void;
  isLoading?: boolean;
  actions?: (proposal: Proposal) => React.ReactNode;
  onAskAboutProposal?: (proposal: Proposal) => void;
  onEditProposal?: (proposalId: string) => void;
  onViewProposal?: (proposalId: string) => void;
  additionalActions?: React.ReactNode;
}

export function ProposalsList({
  proposals = [],
  selectedProposal,
  onSelectProposal,
  actions,
  onAskAboutProposal,
  onEditProposal,
  onViewProposal,
  additionalActions
}: ProposalsListProps) {

  const currencySymbol = useCurrencySymbol();
  const router = useRouter();
  const params = useParams();
  const { sendMessage, setIsOpen, setIsFloating } = useChat();
  const deleteMutation = useMutateDeleteProposal();

  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  // Ensure proposals is always an array
  const safeProposals = Array.isArray(proposals) ? proposals : [];

  // Get search query and pagination from context
  const {
    setSearchQuery,
    searchQuery,
    totalCount: contextTotalCount,
    currentPage,
    totalPages,
    pageSize,
    handlePageChange,
    handlePageSizeChange,
  } = useProposalIQ();

  // Use total count from context
  const totalCount = contextTotalCount || safeProposals.length;

  // Use proposals directly (pagination handled by backend)
  const displayedProposals = safeProposals;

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

  const formatAmountWithUnit = useCallback(
    (
      value?: number | null,
      unit?: string | null,
      fallback?: string
    ) => {
      if (value === undefined || value === null) {
        return fallback ?? "—";
      }
      const normalized = (unit || "LACS").toUpperCase();
      const suffix = normalized.startsWith("CR") ? "Cr" : "L";
      return `${currencySymbol}${value.toLocaleString("en-IN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })} ${suffix}`;
    },
    [currencySymbol]
  );

  const columns: LinearTableColumn<Proposal>[] = [
    {
      key: 'name',
      label: 'Proposal',
      truncate: true,
      maxWidth: 'max-w-sm',
      getTooltip: (proposal: Proposal) => proposal.name,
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
          {formatAmountWithUnit(
            proposal.amount_display_value,
            proposal.amount_currency_unit,
            proposal.amount_display || proposal.amountDisplay || proposal.budgetDisplay || `${currencySymbol}0`
          )}
        </span>
      )
    },
    {
      key: 'budget_available',
      label: 'Available',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {formatAmountWithUnit(
            proposal.budget_available_display_value,
            proposal.budget_available_currency_unit,
            proposal.budget_available_display || '—'
          )}
        </span>
      )
    },
    {
      key: 'budget_allocated',
      label: 'Allocated',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {formatAmountWithUnit(
            proposal.budget_allocated_display_value,
            proposal.budget_allocated_currency_unit,
            proposal.budget_allocated_display || '—'
          )}
        </span>
      )
    },
    {
      key: 'budget_reserved',
      label: 'Reserved',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {formatAmountWithUnit(
            proposal.budget_reserved_display_value,
            proposal.budget_reserved_currency_unit,
            proposal.budget_reserved_display || '—'
          )}
        </span>
      )
    },
    {
      key: 'category',
      label: 'Category',
      render: (proposal: Proposal) => {
        const category = proposal.category;
        if (!category) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        const isUnbudgeted = category.toLowerCase() === 'unbudgeted';
        return (
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${
            isUnbudgeted
              ? 'bg-amber-100 text-amber-800'
              : 'bg-emerald-100 text-emerald-800'
          }`}>
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </span>
        );
      }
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
      key: 'attachments',
      label: '',
      className: 'w-12 text-center',
      render: (proposal: Proposal) => {
        const attachmentCount = proposal.attachment_count || (proposal.attachments?.length || 0);

        // Show muted icon when no attachments
        if (attachmentCount === 0) {
          return (
            <Paperclip className="h-4 w-4 text-muted-foreground/30 mx-auto" />
          );
        }

        return (
          <AttachmentIconDropdown
            attachmentCount={attachmentCount}
            proposalId={proposal.id}
            playbookSlug={playbookSlug || 'capex'}
            onViewAll={() => {
              // Navigate to sidebar by selecting proposal
              onSelectProposal(proposal);
            }}
            onDownloadAll={() => {
              // Download all attachments as ZIP
              downloadProposalAttachments(proposal.id, playbookSlug || 'capex');
            }}
          />
        );
      }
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
                onViewProposal?.(proposal.id);
              }}
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </DropdownMenuItem>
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
      {/* Empty State */}
      {safeProposals.length === 0 && !searchQuery ? (
        <div className="p-16 text-center space-y-4">
          <div>
            <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>
              No proposals yet
            </h3>
            <p className={linearTokens.text.body.secondary}>
              Create your first proposal to get started
            </p>
          </div>
          {additionalActions && (
            <div className="flex justify-center">
              {additionalActions}
            </div>
          )}
        </div>
      ) : (
        <LinearTable
          data={displayedProposals}
          columns={columns}
          itemName="proposals"
          onRowClick={onSelectProposal}
          selectedItem={selectedProposal}
          getItemId={(proposal) => proposal.id || `proposal-${proposal.proposal_no || 'unknown'}`}
          // Built-in search
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search proposals..."
          // Action buttons in header
          headerActions={additionalActions}
          // Built-in pagination
          pagination={{
            currentPage,
            totalPages,
            pageSize,
            totalCount,
            onPageChange: handlePageChange,
            onPageSizeChange: handlePageSizeChange,
          }}
        />
      )}
    </div>
  );
}