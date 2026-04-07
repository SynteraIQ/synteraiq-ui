'use client';

import { Proposal, ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { Button, useChat, linearTokens, LinearTable, LinearTableColumn, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, CategoryBadge, EmptyState } from "@synteraiq/design-system";
import { Edit2, Eye, FileSignature, FileText, MoreVertical, Paperclip, Trash2 } from 'lucide-react';
import { useRouter, useParams } from "next/navigation";
import React, { useState } from "react";
import { ProposalBadge } from "../ProposalBadge";
import { toast } from "sonner";
import { useMutateDeleteProposal } from "../../api/useMutateDeleteProposal";
import { AttachmentIconDropdown } from "../AttachmentIconDropdown/AttachmentIconDropdown";
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';
import { useProposalIQ } from '@/src/features/playbooks/capex/providers/ProposalIQContext';
import { usePermissions } from '@/src/features/platform/compliance/hooks/use-permissions';
import { useAuth } from '@/src/features/platform/auth/providers/AuthContext';
import { useAccessibleDepartments } from '@/src/features/platform/auth/hooks/useAccessibleDepartments';
import { PERMISSIONS } from '@synteraiq/compliance-iq';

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

  const router = useRouter();
  const params = useParams();
  const { sendMessage, setIsOpen, setIsFloating } = useChat();
  const deleteMutation = useMutateDeleteProposal();
  const { hasPermissions } = usePermissions();
  const { isLoadingInitialAuth } = useAuth();
  const { hasNoDepartmentAccess } = useAccessibleDepartments();
  const canUpdateProposal = hasPermissions(PERMISSIONS.CAPEX_PROPOSAL.UPDATE);

  // Extract route params
  const slug = params?.slug as string;
  const playbookSlug = params?.playbookSlug as string || 'capex';
  const workspaceSlug = (params as any)?.workspaceSlug as string | undefined;

  // Tracks which row's 3-dot menu is open; ensures only one is open at a time
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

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
            {proposal.proposal_no || 'No ID'}
          </p>
        </div>
      )
    },
    {
      key: 'department',
      label: 'Department',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.department_name || '—'}
        </span>
      )
    },
    {
      key: 'aop_project_name',
      label: 'AOP Project',
      render: (proposal: Proposal) => (
        <span className="text-sm text-foreground">
          {proposal.aop_project_name || '—'}
        </span>
      )
    },
    {
      key: 'amount',
      label: 'Requested Budget',
      render: (proposal: Proposal) => (
        <span className="text-sm font-medium text-foreground">
          {proposal.amount_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_shortfall',
      label: 'Shortfall',
      render: (proposal: Proposal) => {
        if (!proposal.cross_util_type || proposal.cross_util_type === 'none') {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <span className="text-sm font-medium text-orange-600">
            {proposal.budget_shortfall_display || proposal.budget_shortfall || '—'}
          </span>
        );
      }
    },
    {
      key: 'category',
      label: 'Category',
      render: (proposal: Proposal) => (
        <CategoryBadge category={proposal.category} />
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
      render: (proposal: Proposal) => {
        const isPendingApproval = proposal.status === ProposalStatus.PENDING_APPROVAL ||
                                   proposal.status === ProposalStatus.SUBMITTED;

        if (isPendingApproval) {
          return (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                // Navigate to approvals page with this proposal filtered
                router.push(`/${slug}/playbooks/${playbookSlug}/approvals?proposalId=${proposal.id}`);
              }}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              title="Go to approval"
            >
              <ProposalBadge proposal={proposal} />
            </button>
          );
        }

        return <ProposalBadge proposal={proposal} />;
      }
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
    const isDraft = proposal.status === ProposalStatus.DRAFT;
    const isOnHold = proposal.status === ProposalStatus.ON_HOLD;
    const isPendingReview = proposal.status === ProposalStatus.PENDING_APPROVAL || proposal.status === ProposalStatus.SUBMITTED;
    const canEditByStatus = isDraft || isOnHold; // On hold: initiator/GM can edit and attach documents
    const editDisabled =
      isLoadingInitialAuth || !canUpdateProposal;
    const editTitle = !canUpdateProposal
      ? 'You need permission to edit proposals (capex.proposal.update)'
      : isOnHold
        ? 'Edit proposal (on hold – you can update details and attach documents)'
        : 'Edit proposal';

    return (
      <div className={linearTokens.table.actions.containerVisible}>
        {/* Edit: shown for draft / on hold; disabled without RBAC or while auth loads */}
        {canEditByStatus && (
          <Button
            size="sm"
            disabled={editDisabled}
            onClick={(e) => {
              e.stopPropagation();
              if (editDisabled) return;
              handleNavigateToEditProposal(proposal.id);
            }}
            title={editTitle}
            className={`${linearTokens.table.prominentActions.primary.base} ${linearTokens.table.prominentActions.colors.draft}`}
          >
            <Edit2 className={linearTokens.table.prominentActions.primary.icon} />
            Edit
          </Button>
        )}
        {/* Three-dot menu */}
        <DropdownMenu
          open={openMenuId === proposal.id}
          onOpenChange={(open) => setOpenMenuId(open ? proposal.id : null)}
        >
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
            {isPendingReview && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  handleNavigateToApproval(proposal.id);
                }}
              >
                <FileSignature className="h-4 w-4 mr-2" />
                Review
              </DropdownMenuItem>
            )}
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
        <EmptyState
          type="no-proposals"
          action={additionalActions}
          title={hasNoDepartmentAccess ? 'No department access' : undefined}
          description={
            hasNoDepartmentAccess
              ? 'You are not assigned to a department. Contact an administrator to be added to a department to see proposals here.'
              : undefined
          }
        />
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