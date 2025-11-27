'use client';

import { Approval, ApprovalAction } from "@/src/features/playbooks/capex/approvals/model/types";
import { shouldShowAction } from "@/src/features/playbooks/capex/approvals/utils/actions";
import { usePermissions } from "@/src/features/platform/compliance/hooks/use-permissions";
import { ProposalStatus } from "@/src/features/playbooks/capex/proposals/model/types";
import { ProposalBadge } from "@/src/features/playbooks/capex/proposals/ui/ProposalBadge";
import { ProposalButton } from "@/src/features/playbooks/capex/proposals/ui/ProposalButton";
import { AttachmentIconDropdown } from "@/src/features/playbooks/capex/proposals/ui/AttachmentIconDropdown/AttachmentIconDropdown";
import { PERMISSIONS } from "@synteraiq/compliance-iq";
import { Button, When, linearTokens, LinearTable, LinearTableColumn, SearchBar } from "@synteraiq/design-system";
import { Check, X, Pause, FileText, Info, Paperclip } from 'lucide-react';
import { downloadProposalAttachments } from '@/src/features/playbooks/capex/proposals/utils/proposal-download-utils';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import React, { useState, useMemo, useCallback } from 'react';
import { useCurrencySymbol } from "@/src/features/platform/account/hooks/useAccountSettings";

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
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { WithPermissions, hasPermissions } = usePermissions();
  const currencySymbol = useCurrencySymbol();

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

  // Extract route params
  const slug = params?.slug as string;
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
          {formatAmountWithUnit(
            approval.amount_display_value,
            approval.amount_currency_unit,
            approval.amount_display
          )}
        </span>
      )
    },
    {
      key: 'budget_available',
      label: 'Available',
      render: (approval: Approval) => (
        <span className="text-sm text-foreground">
          {formatAmountWithUnit(
            approval.proposal_details?.budget_available_display_value,
            approval.proposal_details?.budget_available_currency_unit,
            approval.proposal_details?.budget_available_display || '—'
          )}
        </span>
      )
    },
    {
      key: 'category',
      label: 'Category',
      render: (approval: Approval) => {
        const category = approval.proposal_details?.category || approval.proposal_details?.category_display;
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
      className: 'w-12 text-center',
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
    {
      key: 'actions',
      label: '',
      className: 'text-right',
      render: (approval: Approval) => {
        return (
          <div className={linearTokens.table.actions.containerVisible}>
            {/* Go to Proposal button - prominent */}
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                const proposalId = approval.proposal_id || approval.id;
                if (slug && playbookSlug) {
                  router.push(`/${slug}/playbooks/${playbookSlug}/proposals?view=list-proposals&proposalId=${proposalId}`);
                }
              }}
              title="Go to Proposal"
              className={`${linearTokens.table.prominentActions.primary.base} ${linearTokens.table.prominentActions.colors.info}`}
            >
              <FileText className={linearTokens.table.prominentActions.primary.icon} />
              View Proposal
            </Button>
          </div>
        );
      }
    }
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
          <div className="p-16 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className={`${linearTokens.text.body.primary} mb-2`}>
              {showOnlyMyApprovals ? 'No approvals assigned to you' : 'No approvals yet'}
            </h3>
            <p className={linearTokens.text.body.secondary}>
              {showOnlyMyApprovals
                ? 'You have no pending approvals at this time'
                : 'Approvals will appear here when proposals are submitted'}
            </p>
          </div>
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