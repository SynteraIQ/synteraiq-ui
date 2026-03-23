'use client';

import { Approval, ApprovalAction } from "@/src/features/playbooks/capex/approvals/model/types";
import { shouldShowAction } from "@/src/features/playbooks/capex/approvals/utils/actions";
import { usePermissions } from "@/src/features/platform/compliance/hooks/use-permissions";
import { ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { ProposalBadge } from "@/src/features/playbooks/capex/proposals/ui/ProposalBadge";
import { ProposalButton } from "@/src/features/playbooks/capex/proposals/ui/ProposalButton";
import { AttachmentIconDropdown } from "@/src/features/playbooks/capex/proposals/ui/AttachmentIconDropdown/AttachmentIconDropdown";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { When, linearTokens, LinearTable, LinearTableColumn, SearchBar, CategoryBadge, EmptyState, Label, Switch } from "@synteraiq/design-system";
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
  /** When set, shows a toggle to filter to approvals assigned to the current user */
  myApprovalsOnly?: boolean;
  onMyApprovalsOnlyChange?: (value: boolean) => void;
}

export function ApprovalsList({
  approvals = [],
  selectedApproval,
  onSelectApproval,
  onHandleAction,
  isLoading,
  additionalActions,
  totalCount = 0,
  currentPage = 1,
  totalPages = 1,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  searchQuery = '',
  onSearchChange,
  myApprovalsOnly = true,
  onMyApprovalsOnlyChange,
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
      getTooltip: (approval: Approval) => approval.proposal_details?.name,
      render: (approval: Approval) => (
        <div className={linearTokens.table.column.iconText.textContainer}>
          <p className={linearTokens.table.column.iconText.primary}>{approval.proposal_details?.name}</p>
          <p className={linearTokens.table.column.iconText.secondary}>
            {approval.proposal_details?.proposal_no || 'No ID'}
          </p>
        </div>
      )
    },
    {
      key: 'department',
      label: 'Department',
      render: (approval: Approval) => (
        <span className="text-sm text-foreground">
          {approval.proposal_details?.department_name || '—'}
        </span>
      )
    },
    {
      key: 'requested',
      label: 'Requested Budget',
      render: (approval: Approval) => (
        <span className="text-sm font-medium text-foreground">
          {approval.proposal_details?.budget_requested_display || '—'}
        </span>
      )
    },
    {
      key: 'budget_shortfall',
      label: 'Shortfall',
      render: (approval: Approval) => {
        const crossUtilType = approval.proposal_details?.cross_util_type;
        if (!crossUtilType || crossUtilType === 'none') {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        const shortfall = approval.proposal_details?.budget_shortfall_display || approval.proposal_details?.budget_shortfall;
        return (
          <span className="text-sm font-medium text-orange-600">
            {shortfall || '—'}
          </span>
        );
      }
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
        const type =  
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
        const proposalId = approval.proposal_details?.proposal_id || approval.id;
        const attachmentCount = approval.proposal_details?.attachment_count || 0;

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

  const filterToggle =
    onMyApprovalsOnlyChange != null ? (
      <div className="flex items-center gap-2 shrink-0">
        <Label htmlFor="approvals-my-only" className="text-xs text-muted-foreground whitespace-nowrap cursor-pointer">
          My approvals only
        </Label>
        <Switch
          id="approvals-my-only"
          checked={myApprovalsOnly}
          onCheckedChange={onMyApprovalsOnlyChange}
        />
      </div>
    ) : null;

  return (
    <div className="space-y-3">
      {filterToggle && (
        <div className="flex items-center justify-end px-1">{filterToggle}</div>
      )}
      {/* Empty State */}
      {safeApprovals.length === 0 ? (
        <div className="flex flex-col">
          {/* Header with search - shown even when empty */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b">
            {onSearchChange && (
              <SearchBar
                value={searchQuery}
                onChange={onSearchChange}
                placeholder="Search approvals..."
              />
            )}
          </div>
          <EmptyState
            type="no-approvals"
            title="No approvals yet"
            description="Approvals will appear here when proposals are submitted"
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