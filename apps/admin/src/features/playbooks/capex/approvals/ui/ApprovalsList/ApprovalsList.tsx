'use client';

import { Approval, ApprovalAction } from "@/src/features/playbooks/capex/approvals/model/types";
import { shouldShowAction } from "@/src/features/playbooks/capex/approvals/utils/actions";
import { usePermissions } from "@/src/features/platform/compliance/hooks/use-permissions";
import { ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { ProposalBadge } from "@/src/features/playbooks/capex/proposals/ui/ProposalBadge";
import { ProposalButton } from "@/src/features/playbooks/capex/proposals/ui/ProposalButton";
import { AttachmentIconDropdown } from "@/src/features/playbooks/capex/proposals/ui/AttachmentIconDropdown/AttachmentIconDropdown";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { When, linearTokens, LinearTable, LinearTableColumn, SearchBar, CategoryBadge, EmptyState } from "@synteraiq/design-system";
import { Check, X, Pause, Info, Paperclip } from 'lucide-react';
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';
import { useSearchParams, useParams } from 'next/navigation';
import React, { useState, useMemo, useCallback } from 'react';
interface ApprovalsListProps {
  approvals?: Approval[];
  selectedApproval: Approval | null;
  onSelectApproval: (approval: Approval) => void;
  onHandleAction?: (approval: Approval, action: ApprovalAction) => void;
  isLoading?: boolean;
  showOnlyMyApprovals?: boolean;
  onToggleMyApprovals?: (show: boolean) => void;
  additionalActions?: React.ReactNode;
  totalCount?: number;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  // Search props
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function ApprovalsList({
  approvals = [],
  selectedApproval,
  onSelectApproval,
  onHandleAction,
  isLoading,
  showOnlyMyApprovals = true,
  onToggleMyApprovals,
  additionalActions,
  totalCount = 0,
  currentPage = 1,
  totalPages = 1,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  searchQuery = '',
  onSearchChange,
}: ApprovalsListProps) {
  const params = useParams();
  const searchParams = useSearchParams();
  const { WithPermissions, hasPermissions } = usePermissions();

  // Extract route params
  const playbookSlug = params?.playbookSlug as string;

  // Ensure approvals is always an array
  const safeApprovals = Array.isArray(approvals) ? approvals : [];

  // Use approvals directly (pagination handled by backend)
  const displayedApprovals = safeApprovals;

  const handleAction = (approval: Approval, action: ApprovalAction) => {
    onHandleAction?.(approval, action);
  };

  const columns: LinearTableColumn<Approval>[] = [
    {
      key: 'proposal_name',
      label: 'Proposal',
      truncate: true,
      maxWidth: 'max-w-sm',
      getTooltip: (approval: Approval) => approval.proposal_name,
      render: (approval: Approval) => (
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{approval.proposal_name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>
            {approval.proposal_details?.proposal_no || 'No ID'} • {approval.department || 'No Dept'}
          </p>
        </div>
      )
    },
    {
      key: 'requested',
      label: 'Amount',
      render: (approval: Approval) => (
        <span className="text-sm font-medium text-foreground">
          {approval.amount_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_available',
      label: 'Available',
      render: (approval: Approval) => (
        <span className="text-sm text-foreground">
          {approval.proposal_details?.budget_available_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_allocated',
      label: 'Allocated',
      render: (approval: Approval) => (
        <span className="text-sm text-foreground">
          {approval.proposal_details?.budget_allocated_display || 
           (approval as any).budget_allocated_display || 
           '—'}
        </span>
      )
    },
    {
      key: 'budget_reserved',
      label: 'Reserved',
      render: (approval: Approval) => (
        <span className="text-sm text-foreground">
          {approval.proposal_details?.budget_reserved_display || 
           (approval as any).budget_reserved_display || 
           '—'}
        </span>
      )
    },
    {
      key: 'category',
      label: 'Category',
      render: (approval: Approval) => (
        <CategoryBadge category={approval.proposal_details?.category || approval.proposal_details?.category_display} />
      )
    },
    {
      key: 'cross_util_type',
      label: 'Type',
      render: (approval: Approval) => {
        const type = approval.proposal_details?.cross_util_type || 
                     (approval as any).cross_util_type;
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
      key: 'approval_status',
      label: 'Status',
      render: (approval: Approval) => (
        <ProposalBadge proposal={approval as any} />
      )
    },
    {
      key: 'requester',
      label: 'Requested By',
      render: (approval: Approval) => (
        <span className={linearTokens.table.column.text.primary}>
          {approval.requester_name || '—'}
        </span>
      )
    },
    {
      key: 'attachments',
      label: '',
      className: 'w-8 text-center',
      render: (approval: Approval) => {
        // Approvals use proposal attachments via proposal_id
        const proposalId = approval.proposal_id || approval.id;
        const attachmentCount = approval.attachment_count ||
                                approval.proposal_details?.attachment_count ||
                                (approval.proposal_details?.attachments?.length || 0);

        // Show muted icon when no attachments
        if (!proposalId || attachmentCount === 0) {
          return (
            <Paperclip className="h-4 w-4 text-muted-foreground/30 mx-auto" />
          );
        }

        return (
          <AttachmentIconDropdown
            attachmentCount={attachmentCount}
            proposalId={proposalId}
            playbookSlug={playbookSlug || 'capex'}
            onViewAll={() => {
              // Navigate to sidebar by selecting approval
              onSelectApproval(approval);
            }}
            onDownloadAll={() => {
              // Download all attachments as ZIP (using proposal_id)
              downloadProposalAttachments(proposalId, playbookSlug || 'capex');
            }}
          />
        );
      }
    },
  ];

  // Header actions removed - now in parent toolbar

  return (
    <div className="space-y-3">
      {/* Empty State */}
      {safeApprovals.length === 0 ? (
        <div className="flex flex-col">
          {/* Header with search and radio buttons - shown even when empty */}
          <div className="flex items-center justify-between px-4 py-3 border-b">
            {/* Search input */}
            {onSearchChange && (
              <SearchBar
                value={searchQuery}
                onChange={onSearchChange}
                placeholder="Search approvals..."
              />
            )}
            {/* Radio button toggle */}
            {onToggleMyApprovals && (
              <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => onToggleMyApprovals(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    showOnlyMyApprovals
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  My Approvals
                </button>
                <button
                  type="button"
                  onClick={() => onToggleMyApprovals(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    !showOnlyMyApprovals
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All Approvals
                </button>
              </div>
            )}
          </div>
          <EmptyState
            type="no-approvals"
            title={showOnlyMyApprovals ? 'No approvals assigned to you' : 'No approvals yet'}
            description={showOnlyMyApprovals
              ? 'You have no pending approvals at this time'
              : 'Approvals will appear here when proposals are submitted'}
          />
        </div>
      ) : (
        <LinearTable
          data={displayedApprovals}
          columns={columns}
          itemName="approvals"
          onRowClick={onSelectApproval}
          selectedItem={selectedApproval}
          getItemId={(approval) => approval.id}
          // Built-in search
          searchValue={searchQuery}
          onSearchChange={onSearchChange}
          searchPlaceholder="Search approvals..."
          // My Approvals toggle in header - radio button style
          headerActions={onToggleMyApprovals && (
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              <button
                type="button"
                onClick={() => onToggleMyApprovals(true)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  showOnlyMyApprovals
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                My Approvals
              </button>
              <button
                type="button"
                onClick={() => onToggleMyApprovals(false)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  !showOnlyMyApprovals
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                All Approvals
              </button>
            </div>
          )}
          // Built-in pagination
          pagination={onPageChange && onPageSizeChange ? {
            currentPage,
            totalPages,
            pageSize,
            totalCount,
            onPageChange,
            onPageSizeChange,
          } : undefined}
        />
      )}
    </div>
  );
}